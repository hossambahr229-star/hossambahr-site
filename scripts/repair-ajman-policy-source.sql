-- Operational data repair only. No schema, permission, account, storage or government-fact change.
begin;
do $repair$
declare b public.hb_service_bindings%rowtype;p public.hb_policy_versions%rowtype;s public.hb_policy_sources%rowtype;n uuid;rules_next jsonb;ids_next uuid[];
tag text := 'ajman-official-source-address-2026-11-30';
old_url text := 'https://media.ajman.ae/ar/servicecatalog/services/2862';
new_url text := 'https://www.ajman.ae/ar/servicecatalog/services/2862';
begin
 select * into strict b from public.hb_service_bindings where service_slug='تأسيس-منشأة-جديدة-في-عجمان' and active for update;
 select * into strict p from public.hb_policy_versions where policy_key=b.policy_key and jurisdiction_id is not distinct from b.jurisdiction_id and status='active' for update;
 if p.reviewed_by=tag then return;end if;
 if p.version<>2 or p.reviewed_by<>'ajman-issuance-official-fields-2026-10-25' then raise exception 'Unexpected source policy version';end if;
 select * into strict s from public.hb_policy_sources where id=any(p.source_ids) and active and source_url=old_url and authority_key=b.authority_key and metadata->>'service_slug'=b.service_slug;
 rules_next:=replace(p.rules::text,old_url,new_url)::jsonb;
 if rules_next=p.rules then raise exception 'No source references to repair';end if;
 -- Preserve reasons, operation rules and order; only sourceRefs may differ.
 if (select jsonb_agg(value-'sourceRefs' order by ordinality) from jsonb_array_elements(p.rules) with ordinality) is distinct from
    (select jsonb_agg(value-'sourceRefs' order by ordinality) from jsonb_array_elements(rules_next) with ordinality) then raise exception 'Non-source facts changed';end if;
 insert into public.hb_policy_sources(jurisdiction_id,authority_key,title,source_url,source_type,last_verified_at,active,review_required,metadata,country_pack_id,authority_id)
 values(s.jurisdiction_id,s.authority_key,s.title,new_url,s.source_type,now(),true,s.review_required,s.metadata||jsonb_build_object('source_address_review',tag,'previous_source_url',old_url,'supporting_official_url','https://www.ajman.ae/en/servicecatalog/services/2862','government_fact_review_unchanged',true),s.country_pack_id,s.authority_id) returning id into n;
 select array_agg(case when id=s.id then n else id end order by ordinality) into ids_next from unnest(p.source_ids) with ordinality as a(id,ordinality);
 update public.hb_policy_versions set status='retired',effective_until=now() where id=p.id;
 insert into public.hb_policy_versions(policy_key,jurisdiction_id,version,effective_from,status,rules,source_ids,reviewed_by,reviewed_at,country_pack_id)
 values(p.policy_key,p.jurisdiction_id,p.version+1,now(),'active',rules_next,ids_next,tag,now(),p.country_pack_id);
 update public.hb_policy_sources set active=false where id=s.id and not exists(select 1 from public.hb_policy_versions v where v.status='active' and s.id=any(v.source_ids));
end $repair$;
commit;
