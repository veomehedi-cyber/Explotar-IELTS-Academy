// Spam trap. Real visitors never see or reach this field (it is off-screen, skipped by Tab and hidden
// from screen readers), but bots that fill in every input will. The Server Action drops those submissions.
export function Honeypot() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
