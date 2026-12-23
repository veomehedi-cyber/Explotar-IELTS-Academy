import Link from "next/link";import {notFound} from "next/navigation";
const known:string[]=[];
export function generateStaticParams(){return known.map(path=>({slug:path.split("/")}));}
export default async function PlaceholderPage(props:{params: Promise<{slug:string[]}>}) {
  const params = await props.params;
  const path=params.slug.join("/");if(!known.includes(path))notFound();const title=path.split("/").map(x=>x.replace(/-/g," ")).map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(" / ");return <section className="container-page flex min-h-[55vh] flex-col items-center justify-center py-20 text-center"><span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-primary">Explotar IELTS Academy</span><h1 className="mt-6 text-4xl font-bold text-slate-950">{title}</h1><p className="mt-4 max-w-xl text-slate-600 font-bangla">এই পেজের বিস্তারিত কনটেন্ট পরবর্তী ধাপে যোগ করা হবে।</p><Link href="/" className="mt-8 rounded-full bg-primary px-6 py-3 font-semibold text-white">Back to Home</Link></section>
}