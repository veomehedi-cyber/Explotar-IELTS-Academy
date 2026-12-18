import Link from "next/link";
import { getContactInfo } from "@/lib/content/site-content";

export async function CtaBanner({
  title = "Ready to start your IELTS journey?",
  text = "Talk to our team about the right course and batch for your target band score.",
}: {
  title?: string;
  text?: string;
}) {
  const site = await getContactInfo();
  return (
    <section className="container-page py-10 sm:py-16">
      <div className="overflow-hidden rounded-3xl bg-slate-950 px-7 py-12 text-center text-white sm:px-14">
        <h2 className="font-bangla text-3xl font-bold sm:text-4xl">{title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-slate-300">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/admission"
            className="rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700"
          >
            Apply for admission
          </Link>
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/30 px-7 py-3 font-semibold text-white hover:bg-white/10"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
