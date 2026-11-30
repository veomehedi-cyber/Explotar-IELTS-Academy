import Link from "next/link";

type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  crumb: string;
  children?: React.ReactNode;
};

export function PageHero({ eyebrow, title, description, crumb, children }: Props) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-100/60 blur-3xl"
      />
      <div className="container-page relative py-10 sm:py-20">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link href="/" className="-my-3 -ml-1 inline-flex min-h-tap min-w-tap items-center px-1 hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-700">{crumb}</span>
        </nav>
        <p className="mt-5 text-sm font-bold uppercase tracking-[.16em] text-primary sm:mt-6">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-bangla text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600 sm:mt-5">{description}</p>
        )}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10 max-w-2xl">
      {eyebrow && (
        <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">{eyebrow}</p>
      )}
      <h2 className="mt-2 font-bangla text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-4 leading-7 text-slate-600">{description}</p>}
    </div>
  );
}
