import { useEffect, useState } from "react";
const meta = { title: "Foundations" };
export default meta;
const hues = [
  "persian",
  "arabic",
  "portuguese",
  "english",
  "turkic",
  "dutch",
  "other",
];
const colors = [
  "paper",
  "surface",
  "well",
  "line",
  "land",
  "ink-3",
  "ink-2",
  "ink",
  ...hues.flatMap((f) => ["lang-" + f, "lang-text-" + f]),
];
function light(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((c) => parseInt(c, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function Colours() {
  const [values, set] = useState<Record<string, string>>({});
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    set(
      Object.fromEntries(
        colors.map((c) => [c, css.getPropertyValue("--" + c).trim()]),
      ),
    );
  }, []);
  return (
    <div className="flex flex-wrap gap-6">
      {Object.entries(values).map(([name, color]) => {
        const a = light(color) + 0.05,
          b = light(values.paper) + 0.05;
        return (
          <div key={name} className="t-mono-meta">
            <div
              style={{
                background: color,
                width: 170,
                height: 80,
                borderRadius: 16,
              }}
            />
            {name}
            <br />
            {color} · {Math.max(a / b, b / a).toFixed(2)}:1
          </div>
        );
      })}
    </div>
  );
}
const styles =
  "bn-headword bn-hero bn-display bn-title bn-wall bn-word bn-body en-display en-h2 en-h3 en-lead en-body en-small en-label en-stat mono-meta mono-small script-ar ph-headword ph-hero ph-display ph-title ph-wall ph-word".split(
    " ",
  );
export const Typography = () => (
  <>
    {styles.map((s) => (
      <div key={s} className="flex items-center gap-8 py-3">
        <code className="w-44">{s}</code>
        <span className={"t-" + s}>
          {s.startsWith("bn") ? (
            <span lang="bn">নিলাম</span>
          ) : s === "script-ar" ? (
            <span lang="ar" dir="rtl">
              الإعلام
            </span>
          ) : s.startsWith("ph") ? (
            "nilam"
          ) : (
            "A word for a public notice"
          )}
        </span>
      </div>
    ))}
  </>
);
export const SpacingAndRadius = () => (
  <div className="flex flex-wrap gap-6">
    {["xs", "s", "m", "l", "xl", "2xl", "3xl"].map((s) => (
      <div key={s}>
        {s}
        <div
          className="bg-ink h-10"
          style={{ width: "var(--space-" + s + ")" }}
        />
      </div>
    ))}
    {["s", "m", "l", "pill"].map((s) => (
      <div
        key={"r" + s}
        className="bg-well p-8"
        style={{ borderRadius: "var(--radius-" + s + ")" }}
      >
        {s}
      </div>
    ))}
  </div>
);
