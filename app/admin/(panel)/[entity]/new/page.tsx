import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { notFound } from "next/navigation";
import { EntityForm } from "@/components/admin/entity-form";
import { getEntity } from "@/lib/admin/entities";
import { encode } from "@/lib/admin/fields";
import { loadRelations } from "@/lib/admin/relations";
import { requireAdmin } from "@/lib/auth/session";

const PART_NAME: Record<string, string> = { listening: "Section", reading: "Passage", writing: "Task", speaking: "Part" };

export default async function NewEntity(
  props: { params: Promise<{ entity: string }>; searchParams: Promise<Record<string, string | undefined>> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const entity = getEntity(params.entity);
  if (!entity) notFound();
  const { supabase } = await requireAdmin(`/admin/${entity.key}/new`);
  const relations = await loadRelations(supabase, entity.fields);
  // Links from the portal's edit mode pre-fill fields, e.g. ?skill=listening&part=1 or ?mode=sectional&skill=reading.
  const values = Object.fromEntries(entity.fields.map((f) => {
    const given = searchParams[f.name];
    const allowed = given != null && given.length < 80 && (!f.options || f.options.some(([v]) => v === given));
    return [f.name, allowed ? given : encode(f, null)];
  }));
  const skill = searchParams.skill && PART_NAME[searchParams.skill] ? searchParams.skill : null;
  const context = entity.key === "practice_sets" && skill
    ? `${skill[0].toUpperCase()}${skill.slice(1)} · ${PART_NAME[skill]} ${searchParams.part ?? 1}`
    : entity.key === "portal_mock_tests" && searchParams.mode
      ? (searchParams.mode === "full" ? "Full mock test" : `Sectional · ${skill ?? ""}`)
      : null;
  const portalBack = entity.key === "practice_sets" && skill ? `/mock-test/practice/${skill}?part=${searchParams.part ?? 1}`
    : entity.key === "portal_mock_tests" && searchParams.mode ? `/mock-test/mock-tests?mode=${searchParams.mode}${skill ? `&skill=${skill}` : ""}` : null;

  return (
    <>
      {entity.portal && <MockAdminTabs />}
      <Link href={portalBack ?? `/admin/${entity.key}`} className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">← {portalBack ? "Back to the portal" : entity.label}</Link>
      <h1 className="mb-6 mt-2 flex flex-wrap items-center gap-3 text-2xl font-bold">New {entity.singular}
        {context && <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold capitalize text-indigo-700">{context}</span>}</h1>
      {entity.description && <p className="-mt-4 mb-6 max-w-2xl text-sm text-slate-600">{entity.description}</p>}
      <EntityForm entity={entity.key} id={null} fields={entity.fields} values={values} relations={relations} cancelHref={portalBack ?? `/admin/${entity.key}`}
        publish={entity.key === "practice_sets" || entity.key === "portal_mock_tests" ? { status: "draft", missing: {} } : undefined} />
    </>
  );
}
