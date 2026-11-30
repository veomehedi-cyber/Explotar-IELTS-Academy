import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const found = await getPost(params.slug);
  if (!found) return {};
  return buildMetadata({
    title: `${found.post.title} | Explotar IELTS Academy`,
    description: found.post.excerpt || found.post.title,
    path: `/blog/${found.post.slug}`,
  });
}

export default async function BlogDetail({ params }: { params: { slug: string } }) {
  const found = await getPost(params.slug);
  if (!found) notFound();
  const { post, related } = found;
  const url = `${site.url}/blog/${post.slug}`;

  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <Link href="/blog" className="text-sm font-semibold text-primary">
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
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.coverImage} alt="" className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />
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
      <div className="mt-8 flex flex-wrap gap-3 border-t pt-6">
        <span className="font-semibold">Share:</span>
        <a target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} className="text-primary">
          Facebook
        </a>
        <a target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} className="text-primary">
          LinkedIn
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`} className="text-primary">
          WhatsApp
        </a>
      </div>
      {related.length > 0 && (
        <section className="mt-10 border-t pt-6">
          <h2 className="text-xl font-bold">Related posts</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((x) => (
              <Link key={x.slug} href={`/blog/${x.slug}`} className="rounded-xl border p-4 font-semibold hover:text-primary">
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
