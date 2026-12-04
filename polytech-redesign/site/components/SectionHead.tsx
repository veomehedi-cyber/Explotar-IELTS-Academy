import type { ReactNode } from "react";

export default function SectionHead({ index, label, title, aside }: { index: string; label: string; title: string; aside?: ReactNode }) {
  return (
    <div className="sec-head">
      <div>
        <div className="sec-index"><span>§ {index}</span><i /><span>{label}</span></div>
        <h2>{title}</h2>
      </div>
      {aside ? <div className="sec-aside">{typeof aside === "string" ? <p>{aside}</p> : aside}</div> : null}
    </div>
  );
}
