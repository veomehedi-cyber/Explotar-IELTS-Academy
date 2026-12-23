import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const found = await getPost(params.slug);
  if (!found) return {};
  return buildMetadata({
    title: `${found.post.title} | Explotar IELTS Academy`,
    description: found.post.excerpt || found.post.title,
    path: `/blog/${found.post.slug}`,
  });
}

export default async function BlogDetail(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const found = await getPost(params.slug);
  if (!found) notFound();
  const { post, related } = found;
  const url = `${site.url}/blog/${post.slug}`;

  return (
    <article className="container-page max-w-3xl py-8 sm:py-16">
      <Link href="/blog" className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">
        ← All articles
      </Link>
      <div className="mt-6 text-sm text-slate-500">
        {post.date} · {post.readingTime} min read · By {post.author}
      </div>
      <h1 className="mt-4 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">{post.title}</h1>
      <p className="mt-4 text-lg text-slate-600">{post.excerpt}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            #{tag.replaceAll(" ", "")}
          </span>
        ))}
      </div>
      {post.coverImage && (
        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-2xl sm:mt-8">
          <Image src={post.coverImage} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      {post.html ? (
        <div className="rich-content mt-8 text-base leading-8 text-slate-700" dangerouslySetInnerHTML={{ __html: post.html }} />
      ) : (
        <div className="mt-8">
          {post.content.map((p, i) => (
            <p key={i} className="my-5 text-base leading-8 text-slate-700">
              {p}
            </p>
          ))}
        </div>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-t pt-6">
        <span className="mr-1 font-semibold">Share:</span>
        {[
          ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
          ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
          ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`],
        ].map(([label, href]) => (
          <a key={label} target="_blank" rel="noreferrer" href={href} className="inline-flex min-h-tap items-center rounded-full border border-slate-200 px-4 font-semibold text-primary hover:border-primary">
            {label}
          </a>
        ))}
      </div>
      {related.length > 0 && (
        <section className="mt-10 border-t pt-6">
          <h2 className="text-xl font-bold">Related posts</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((x) => (
              <Link key={x.slug} href={`/blog/${x.slug}`} className="block rounded-xl border p-4 font-semibold hover:text-primary">
                {x.title}
                <p className="mt-2 text-sm font-normal text-slate-500">{x.readingTime} min read</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
