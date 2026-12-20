-- FPS 276 V8.8.0 : activation contrôlée des mouvements, sans déverrouillage des VPSP.
-- Exécuter dans le SQL Editor Supabase. Aucun mouvement de matériel n'est effectué.
BEGIN;

-- Vérifie le moteur actuel avant de permettre son appel par l'application.
SELECT public.verifier_coherence_affectations_sacs();

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = 'affectations_sacs'
          AND c.relrowsecurity
    ) THEN
        RAISE EXCEPTION 'RLS des affectations inactive. Activation abandonnee.';
    END IF;
    IF has_any_column_privilege('authenticated', 'public.affectations_sacs', 'INSERT')
       OR has_any_column_privilege('authenticated', 'public.affectations_sacs', 'UPDATE')
       OR has_table_privilege('authenticated', 'public.affectations_sacs', 'DELETE') THEN
        RAISE EXCEPTION 'Ecriture directe des affectations detectee. Activation abandonnee.';
    END IF;
    IF has_any_column_privilege('anon', 'public.affectations_sacs', 'SELECT')
       OR has_any_column_privilege('anon', 'public.affectations_sacs', 'INSERT')
       OR has_any_column_privilege('anon', 'public.affectations_sacs', 'UPDATE')
       OR has_table_privilege('anon', 'public.affectations_sacs', 'DELETE') THEN
        RAISE EXCEPTION 'Droits anonymes inattendus sur affectations. Activation abandonnee.';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = 'public.vehicules'::regclass
          AND tgname = 'verrou_provisoire_migration_o2'
          AND tgenabled IN ('O', 'A')
          AND NOT tgisinternal
    ) THEN
        RAISE EXCEPTION 'Verrou migration O2 absent ou inactif. Activation abandonnee.';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = 'public.affectations_sacs'::regclass
          AND tgname = 'coherence_operationnelle_affectations'
          AND tgenabled IN ('O', 'A')
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = 'public.affectations_sacs'::regclass
          AND tgname = 'synchronisation_type_affectation_sac'
          AND tgenabled IN ('O', 'A')
    ) THEN
        RAISE EXCEPTION 'Controle des affectations manquant. Activation abandonnee.';
    END IF;
    IF (SELECT count(*) FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid
        WHERE i.indrelid = 'public.affectations_sacs'::regclass
        AND i.indisunique AND i.indisvalid
        AND c.relname IN ('idx_affectation_sac_active_unique', 'idx_affectations_sac_principal_par_type')) <> 2 THEN
        RAISE EXCEPTION 'Index uniques de protection manquants.';
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.effectuer_affectation_v88(
    p_sac_id uuid, p_affectation_attendue uuid,
    p_type_affectation text, p_mode_affectation text,
    p_vehicule_id uuid, p_destination text,
    p_date_retour timestamptz, p_motif text,
    p_role_operationnel text
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
BEGIN
    IF auth.uid() IS NULL
       OR NOT COALESCE(public.compte_actif_dotation(), false)
       OR NOT COALESCE(public.peut_modifier_dotation() OR public.est_chef(), false) THEN
        RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Mouvement non autorise.';
    END IF;
    -- Même verrou transactionnel que le moteur de mouvements.
    PERFORM pg_advisory_xact_lock(hashtextextended('fps276-mouvements-sacs', 0));
    IF NOT EXISTS (
        SELECT 1 FROM public.affectations_sacs
        WHERE id = p_affectation_attendue AND sac_id = p_sac_id AND date_fin IS NULL
    ) THEN
        RAISE EXCEPTION 'Affectation modifiee entre-temps. Actualiser la fiche.';
    END IF;
    RETURN public.affecter_sac(
        p_sac_id, p_type_affectation, p_mode_affectation,
        p_vehicule_id, p_destination, p_date_retour,
        p_motif, p_role_operationnel
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.effectuer_retour_v88(
    p_sac_id uuid, p_affectation_attendue uuid, p_motif text
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
BEGIN
    IF auth.uid() IS NULL
       OR NOT COALESCE(public.compte_actif_dotation(), false)
       OR NOT COALESCE(public.peut_modifier_dotation() OR public.est_chef(), false) THEN
        RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Retour non autorise.';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('fps276-mouvements-sacs', 0));
    IF NOT EXISTS (
        SELECT 1 FROM public.affectations_sacs
        WHERE id = p_affectation_attendue AND sac_id = p_sac_id
        AND date_fin IS NULL AND mode_affectation = 'temporaire'
    ) THEN
        RAISE EXCEPTION 'Affectation temporaire modifiee. Actualiser la fiche.';
    END IF;
    RETURN public.retourner_sac(p_sac_id, p_motif);
END;
$$;

CREATE OR REPLACE FUNCTION public.effectuer_remplacement_v88(
    p_sac_sortant_id uuid, p_affectation_sortante_attendue uuid,
    p_sac_entrant_id uuid, p_affectation_entrante_attendue uuid,
    p_destination_sortant text, p_motif text
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
BEGIN
    IF auth.uid() IS NULL
       OR NOT COALESCE(public.peut_modifier_dotation(), false) THEN
        RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Remplacement reserve a la logistique.';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('fps276-mouvements-sacs', 0));
    IF NOT EXISTS (
        SELECT 1 FROM public.affectations_sacs
        WHERE id = p_affectation_sortante_attendue
        AND sac_id = p_sac_sortant_id AND date_fin IS NULL
    ) OR NOT EXISTS (
        SELECT 1 FROM public.affectations_sacs
        WHERE id = p_affectation_entrante_attendue
        AND sac_id = p_sac_entrant_id AND date_fin IS NULL
    ) THEN
        RAISE EXCEPTION 'Affectation modifiee entre-temps. Actualiser la fiche.';
    END IF;
    RETURN public.remplacer_sac(
        p_sac_sortant_id, p_sac_entrant_id, p_destination_sortant, p_motif
    );
END;
$$;

-- Les moteurs internes restent privés : les seuls appels exposés vérifient
-- l'identité, les droits et l'affectation attendue.
REVOKE ALL ON FUNCTION
    public.affecter_sac(uuid,text,text,uuid,text,timestamptz,text,text),
    public.affecter_sac(uuid,text,text,uuid,text,timestamptz,text),
    public.retourner_sac(uuid,text),
    public.remplacer_sac(uuid,uuid,text,text),
    public.remplacer_sac_interne(uuid,uuid,text,text)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
    public.effectuer_affectation_v88(uuid,uuid,text,text,uuid,text,timestamptz,text,text),
    public.effectuer_retour_v88(uuid,uuid,text),
    public.effectuer_remplacement_v88(uuid,uuid,uuid,uuid,text,text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.effectuer_affectation_v88(uuid,uuid,text,text,uuid,text,timestamptz,text,text),
    public.effectuer_retour_v88(uuid,uuid,text),
    public.effectuer_remplacement_v88(uuid,uuid,uuid,uuid,text,text)
TO authenticated;

-- Vérifications de configuration. Toute incohérence annule la migration.
DO $$
DECLARE f regprocedure;
BEGIN
    FOREACH f IN ARRAY ARRAY[
        'public.effectuer_affectation_v88(uuid,uuid,text,text,uuid,text,timestamptz,text,text)'::regprocedure,
        'public.effectuer_retour_v88(uuid,uuid,text)'::regprocedure,
        'public.effectuer_remplacement_v88(uuid,uuid,uuid,uuid,text,text)'::regprocedure
    ] LOOP
        IF NOT has_function_privilege('authenticated', f, 'EXECUTE')
           OR has_function_privilege('anon', f, 'EXECUTE') THEN
            RAISE EXCEPTION 'Permissions des fonctions V8.8 invalides.';
        END IF;
    END LOOP;
    FOREACH f IN ARRAY ARRAY[
        'public.affecter_sac(uuid,text,text,uuid,text,timestamptz,text,text)'::regprocedure,
        'public.affecter_sac(uuid,text,text,uuid,text,timestamptz,text)'::regprocedure,
        'public.retourner_sac(uuid,text)'::regprocedure,
        'public.remplacer_sac(uuid,uuid,text,text)'::regprocedure,
        'public.remplacer_sac_interne(uuid,uuid,text,text)'::regprocedure
    ] LOOP
        IF has_function_privilege('authenticated', f, 'EXECUTE')
           OR has_function_privilege('anon', f, 'EXECUTE') THEN
            RAISE EXCEPTION 'Moteur de mouvements encore accessible directement.';
        END IF;
    END LOOP;
END;
$$;

COMMIT;

SELECT jsonb_build_object(
    'resultat', 'Configuration V8.8 active',
    'affectations_actives', (SELECT count(*) FROM public.affectations_sacs WHERE date_fin IS NULL),
    'sacs_principaux', (SELECT count(*) FROM public.affectations_sacs WHERE date_fin IS NULL AND role_operationnel = 'principal'),
    'vpsp_operationnels', (SELECT count(*) FROM public.vehicules WHERE upper(reference) LIKE 'VPSP%' AND statut_operationnel = 'operationnel'),
    'verrou_o2_conserve', true
) AS activation_mouvements_v88;
