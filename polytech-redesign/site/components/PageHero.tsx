export default function PageHero({ crumb, title, text }: { crumb: string; title: string; text?: string }) {
  return (
    <div className="page-hero">
      <div className="wrap">
        <div className="crumb">BPI / {crumb}</div>
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
      </div>
      <div className="dim">SCALE 1:1 · BOGURA POLYTECHNIC</div>
    </div>
  );
}
