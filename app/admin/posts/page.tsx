import { requireAdmin } from "@/lib/auth/session";
import { createPost } from "../actions";
import { RowActions, StatusBadge, btn, field } from "@/components/admin/ui";

type Row = { id: string; slug: string; title: string; status: string };

export default async function PostsAdmin() {
  const { supabase } = await requireAdmin("/admin/posts");
  const rows = ((await supabase.from("blog_posts").select("id, slug, title, status").order("created_at", { ascending: false })).data ?? []) as Row[];
  return (
    <>
      <h1 className="text-2xl font-bold">Blog</h1>
      <form action={createPost} className="mt-6 grid gap-3 rounded-2xl border bg-white p-5">
        <input name="title" required placeholder="Title" className={field} />
        <input name="slug" placeholder="URL slug (optional, auto from title)" className={field} />
        <input name="excerpt" placeholder="Short excerpt" className={field} />
        <input name="tags" placeholder="Tags, comma separated" className={field} />
        <textarea name="content" required rows={10} placeholder="Content (blank line between paragraphs)" className={field} />
        <label className="text-sm"><input type="checkbox" name="publish" /> Publish now</label>
        <button className={btn}>Add post</button>
      </form>
      <ul className="mt-6 space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
            <p className="font-semibold">{r.title} <StatusBadge status={r.status} /> <span className="text-xs font-normal text-slate-500">/blog/{r.slug}</span></p>
            <RowActions table="blog_posts" id={r.id} status={r.status} />
          </li>
        ))}
      </ul>
    </>
  );
}
