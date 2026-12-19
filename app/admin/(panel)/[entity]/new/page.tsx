import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { notFound } from "next/navigation";
import { EntityForm } from "@/components/admin/entity-form";
import { getEntity } from "@/lib/admin/entities";
import { encode } from "@/lib/admin/fields";
import { loadRelations } from "@/lib/admin/relations";
import { requireAdmin } from "@/lib/auth/session";

export default async function NewEntity({ params }: { params: { entity: string } }) {
  const entity = getEntity(params.entity);
  if (!entity) notFound();
  const { supabase } = await requireAdmin(`/admin/${entity.key}/new`);
  const relations = await loadRelations(supabase, entity.fields);
  const values = Object.fromEntries(entity.fields.map((f) => [f.name, encode(f, null)]));

  return (
    <>
      {entity.portal && <MockAdminTabs />}
      <Link href={`/admin/${entity.key}`} className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">← {entity.label}</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">New {entity.singular}</h1>
      {entity.description && <p className="-mt-4 mb-6 max-w-2xl text-sm text-slate-600">{entity.description}</p>}
      <EntityForm entity={entity.key} id={null} fields={entity.fields} values={values} relations={relations} cancelHref={`/admin/${entity.key}`} />
    </>
  );
}
