import { base } from "../lib/paths";
export const metadata = {
  title: "Word not found - Bangla Loanword Atlas - ধার",
  robots: { index: false },
};
export default function Missing() {
  return (
    <main className="wrap">
      <span className="t-bn-display" lang="bn">
        ধার
      </span>
      <div className="mt-24">
        <p className="t-mono-meta">404 · loanword bank</p>
        <h1 className="t-en-display mt-4">This word isn’t in the bank yet</h1>
        <a
          className="mt-8 inline-block bg-ink text-on-ink rounded-pill px-6 py-3"
          href={base + "/"}
        >
          Back to the atlas →
        </a>
      </div>
    </main>
  );
}
