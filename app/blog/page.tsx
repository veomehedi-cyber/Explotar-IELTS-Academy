import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { getPosts } from "@/lib/content/blog";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "IELTS Tips & Guides Blog (Bangla & English)",
  description: "IELTS tips, band 7+ strategies, Writing Task 2 ideas, Speaking practice and exam guides in Bangla and English from Explotar IELTS Academy teachers.",
  path: "/blog",
  keywords: ["IELTS tips Bangla", "IELTS blog", "IELTS writing tips", "IELTS speaking tips"],
});

export default async function BlogPage() {
  const blogs = await getPosts();
  return (
    <section className="container-page py-12 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">Insights & advice</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">IELTS Blog</h1>
      <p className="mt-3 max-w-2xl text-slate-600">Study strategies, practical tips and guidance from the Explotar IELTS team.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {blogs.map((post) => (
          <article key={post.slug} className="relative rounded-2xl border p-5 transition hover:border-primary focus-within:ring-2 focus-within:ring-rose-200 sm:p-6">
            <div className="text-sm text-slate-600">
              {post.date} · {post.readingTime} min read
            </div>
            <h2 className="mt-3 text-xl font-bold">
              <Link href={`/blog/${post.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl hover:text-primary">
                {post.title}
              </Link>
            </h2>
            <p className="mt-3 text-slate-600">{post.excerpt}</p>
            <div className="mt-4 text-sm text-slate-600">{post.tags.join(" · ")}</div>
            <span aria-hidden className="mt-3 inline-flex text-sm font-semibold text-primary">
              Read article →
            </span>
          </article>
        ))}
      </div>
      {blogs.length === 0 && <p className="mt-8 rounded-2xl border border-dashed p-10 text-center text-slate-500">No articles yet. Check back soon.</p>}
    </section>
  );
}
