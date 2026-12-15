// Runs before paint. GitHub Pages supplies no visitor country, so the
// handover's unknown-country default applies. No external lookup is made.
(function edition(base) {
  const url = new URL(location.href);
  if (!url.pathname.startsWith(base + "/")) return;
  const path = url.pathname.slice(base.length);
  const prefix = path.match(/^\/(bn|latin)(?=\/|$)/)?.[1];
  const choice = url.searchParams.get("script");
  const valid = choice === "bn" || choice === "latin";
  const cookiePath = base + "/";
  if (valid) {
    document.cookie =
      "script=" +
      choice +
      "; Path=" +
      cookiePath +
      "; Max-Age=31536000; SameSite=Lax";
    url.searchParams.delete("script");
  }
  const saved = document.cookie.match(
    /(?:^|;\s*)script=(bn|latin)(?:;|$)/,
  )?.[1];
  const selected = valid ? choice : prefix || saved || "bn";
  if (valid || (!prefix && selected === "latin")) {
    const rest = prefix ? path.slice(prefix.length + 1) : path;
    url.pathname = base + "/" + selected + (rest || "/");
    location.replace(url.href);
  }
})(document.currentScript.dataset.base);
