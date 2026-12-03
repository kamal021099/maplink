// On-the-fly residence brochure generation.
//
// A brochure is built in the browser as a standalone A4 print document and
// handed to the browser's PDF writer (the "Save as PDF" destination in the
// print dialog). Doing it this way keeps the text vector-crisp and adds no PDF
// library to the bundle.
//
// When the designed brochures land, drop the files in the assets folder and
// list them in STATIC_BROCHURES — those flats then download the real file and
// everything else keeps generating. That map is the only thing to change.

import { Flat, formatArea, formatPrice } from "./flats";
import { categorizedBrands } from "./data";
import { getAssetPath } from "./assets";

/**
 * Static brochures, once they exist. Keys are flat ids — `${towerId}-${unit}`,
 * e.g. "g002-1401". Values are paths under the assets root:
 *
 *   "g002-1401": "assets/brochures/tower-a-1401.pdf",
 */
export const STATIC_BROCHURES: Record<string, string> = {};

const SERIF = 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif';
const SANS = 'Inter, system-ui, "Segoe UI", Helvetica, Arial, sans-serif';

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const slug = (value: string) => value.trim().replace(/\s+/g, "-");

export const brochureFilename = (flat: Flat): string =>
  `Sobha-${slug(flat.towerName)}-${flat.unit}-Brochure.pdf`;

/** Resolves an asset-root-relative path to something the print document can load. */
export type AssetResolver = (src: string) => string;

/**
 * Absolute so the print document can load assets no matter where it is
 * rendered from — a written iframe has no useful base URL of its own, and this
 * works for both the dev server ("/assets/...") and the packaged app ("./assets/...").
 */
const defaultResolve: AssetResolver = (src) =>
  new URL(getAssetPath(src), document.baseURI).href;

const amenityNames = (): string[] => {
  const groups = categorizedBrands as Record<
    string,
    { label: string; brands: { name: string }[] } | undefined
  >;
  return [
    ...(groups.amenities?.brands ?? []),
    ...(groups.services?.brands ?? []),
  ].map((b) => b.name);
};

/**
 * The brochure document. Pure given a resolver, so it can be rendered anywhere
 * (an iframe for printing, or a preview surface) without side effects.
 */
export function buildBrochureHtml(
  flat: Flat,
  resolve: AssetResolver = defaultResolve
): string {
  const rate = Math.round(flat.price / flat.area).toLocaleString("en-IN");
  const hero = flat.images[0];
  const rest = flat.images.slice(1);
  const amenities = amenityNames();
  const generated = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const specs: [string, string][] = [
    ["Unit type", flat.type],
    ["Floor", String(flat.floor)],
    ["Area", formatArea(flat.area)],
    ["Facing", `${flat.facing} facing`],
    ["Tower", flat.towerName],
    ["Status", flat.status],
  ];

  const specRows = specs
    .map(
      ([label, value]) =>
        `<li><span>${esc(label)}</span><b>${esc(value)}</b></li>`
    )
    .join("\n      ");

  const gallery = rest
    .map(
      (img) => `<figure>
        <img src="${esc(resolve(img.src))}" alt="">
        <figcaption>${esc(img.label)}</figcaption>
      </figure>`
    )
    .join("\n      ");

  const chips = amenities
    .map((name) => `<li>${esc(name)}</li>`)
    .join("\n      ");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(brochureFilename(flat))}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: ${SANS};
    color: #2B2521;
    background: #fff;
    /* keep the warm panels and the dark bar when written to PDF */
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 13mm 15mm 11mm;
    background: #FBF8F2;
    display: flex;
    flex-direction: column;
    page-break-after: always;
  }
  .page:last-child { page-break-after: auto; }
  .serif { font-family: ${SERIF}; font-weight: 400; }

  /* header */
  .bar {
    display: flex; align-items: baseline; justify-content: space-between;
    border-bottom: 1px solid #E3D6C0; padding-bottom: 6px; margin-bottom: 10mm;
  }
  .wordmark { font-size: 17pt; letter-spacing: 0.22em; color: #2B2521; }
  .bar-tag {
    font-size: 7.5pt; letter-spacing: 0.2em; text-transform: uppercase;
    color: #8A7A66;
  }

  /* cover */
  .hero {
    height: 96mm; overflow: hidden; border-radius: 3mm;
    background: #EFE7D8; border: 1px solid #E3D6C0;
  }
  .hero img { width: 100%; height: 100%; object-fit: cover; display: block; }

  .ident {
    display: flex; align-items: flex-end; justify-content: space-between;
    gap: 8mm; margin-top: 8mm;
  }
  .kicker {
    margin: 0; font-size: 7.5pt; letter-spacing: 0.24em;
    text-transform: uppercase; color: #8A7A66;
  }
  .ident h1 { margin: 2mm 0 0; font-size: 32pt; line-height: 1; color: #2B2521; }
  .sub { margin: 2.5mm 0 0; font-size: 10pt; color: #4A4038; }
  .ident-r { text-align: right; }
  .price { margin: 2mm 0 0; font-size: 21pt; line-height: 1; color: #2B2521; }
  .rate { margin: 1.6mm 0 0; font-size: 8pt; color: #8A7A66; }

  .rule { height: 1px; background: #E3D6C0; margin: 8mm 0 6mm; }

  /* specs */
  .specs {
    list-style: none; margin: 0; padding: 0;
    display: grid; grid-template-columns: 1fr 1fr; gap: 0 10mm;
  }
  .specs li {
    display: flex; align-items: baseline; justify-content: space-between;
    gap: 4mm; padding: 2.6mm 0; border-bottom: 1px solid #E3D6C0;
    font-size: 9.5pt;
  }
  .specs span { color: #8A7A66; font-size: 8pt; letter-spacing: 0.08em; text-transform: uppercase; }
  .specs b { font-weight: 600; color: #2B2521; }

  /* site plan */
  .plan { margin: 9mm 0 0; }
  .plan img {
    width: 100%; height: 74mm; object-fit: contain; display: block;
    background: #FFFFFF; border: 1px solid #E3D6C0; border-radius: 3mm;
  }
  .plan figcaption {
    margin-top: 2.5mm; font-size: 7pt; letter-spacing: 0.16em;
    text-transform: uppercase; color: #8A7A66; text-align: center;
  }

  /* page 2 */
  .section {
    margin: 0 0 5mm; font-size: 14pt; color: #2B2521;
    display: flex; align-items: baseline; gap: 4mm;
  }
  .section small {
    font-family: ${SANS}; font-size: 7.5pt; letter-spacing: 0.18em;
    text-transform: uppercase; color: #8A7A66;
  }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
  .grid figure { margin: 0; }
  .grid img {
    width: 100%; height: 42mm; object-fit: cover; display: block;
    border-radius: 2mm; background: #EFE7D8; border: 1px solid #E3D6C0;
  }
  .grid figcaption {
    margin-top: 1.8mm; font-size: 7.5pt; color: #8A7A66;
  }

  .chips {
    list-style: none; margin: 0 0 8mm; padding: 0;
    display: flex; flex-wrap: wrap; gap: 2.5mm;
  }
  .chips li {
    font-size: 8.5pt; color: #4A4038; border: 1px solid #E3D6C0;
    background: #F7F2E8; border-radius: 99px; padding: 2mm 4mm;
  }

  .terms {
    margin-top: auto; border-top: 1px solid #E3D6C0; padding-top: 5mm;
    font-size: 7pt; line-height: 1.55; color: #8A7A66;
  }
  .terms b { color: #4A4038; }
  .stamp {
    margin-top: 4mm; font-size: 7pt; letter-spacing: 0.16em;
    text-transform: uppercase; color: #8A7A66;
  }
</style>
</head>
<body>

<!-- cover -->
<section class="page">
  <div class="bar">
    <span class="wordmark serif">SOBHA</span>
    <span class="bar-tag">Residence brochure</span>
  </div>

  ${
    hero
      ? `<div class="hero"><img src="${esc(resolve(hero.src))}" alt=""></div>`
      : ""
  }

  <div class="ident">
    <div>
      <p class="kicker">${esc(flat.towerName)}</p>
      <h1 class="serif">${esc(flat.unit)}</h1>
      <p class="sub">${esc(flat.type)} &middot; Floor ${flat.floor} &middot; ${esc(flat.facing)} facing</p>
    </div>
    <div class="ident-r">
      <p class="kicker">Price</p>
      <p class="price serif">${esc(formatPrice(flat.price))}</p>
      <p class="rate">&#8377;${rate} per sq ft</p>
    </div>
  </div>

  <div class="rule"></div>

  <ul class="specs">
      ${specRows}
  </ul>

  <figure class="plan">
    <img src="${esc(resolve("assets/dummy-map.svg"))}" alt="Site plan">
    <figcaption>Site plan &middot; illustrative, not to scale</figcaption>
  </figure>
</section>

<!-- gallery & details -->
<section class="page">
  <div class="bar">
    <span class="wordmark serif">SOBHA</span>
    <span class="bar-tag">${esc(flat.towerName)} &middot; ${esc(flat.unit)}</span>
  </div>

  ${
    rest.length
      ? `<h2 class="section serif">Gallery <small>Representative interiors</small></h2>
  <div class="grid">
      ${gallery}
  </div>`
      : ""
  }

  <h2 class="section serif" style="margin-top:9mm">Community amenities</h2>
  <ul class="chips">
      ${chips}
  </ul>

  <div class="terms">
    <p><b>Disclaimer.</b> The site plan and all images are illustrative and are
    not to scale. Interiors shown are representative of this unit type and may
    not depict this specific apartment. Areas are as per the current plan and
    are subject to final measurement. Prices are indicative, exclusive of stamp
    duty, registration, GST, preferential location charges, parking, club
    membership and other statutory levies, and are subject to change without
    notice. Availability is as at the date of generation. RERA registration
    details to be provided.</p>
    <p class="stamp">Sobha &middot; Sales Gallery &middot; Tower A &ndash; D &middot; Generated ${esc(generated)}</p>
  </div>
</section>

</body>
</html>`;
}

/** A DOM download for a pre-built brochure file. */
function downloadFile(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function waitForImages(doc: Document, timeoutMs = 10000): Promise<unknown> {
  const pending = Array.from(doc.images)
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise((resolve) => {
          img.addEventListener("load", () => resolve(null), { once: true });
          img.addEventListener("error", () => resolve(null), { once: true });
        })
    );
  if (!pending.length) return Promise.resolve();
  return Promise.race([
    Promise.all(pending),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

/**
 * Print the generated brochure from a hidden iframe, leaving the app's own DOM
 * untouched. The browser's print preview offers "Save as PDF"; the document
 * title becomes the suggested filename.
 */
export async function printGeneratedBrochure(flat: Flat): Promise<void> {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("title", "Brochure");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  iframe.srcdoc = buildBrochureHtml(flat);
  document.body.appendChild(iframe);

  // srcdoc loads asynchronously; a srcdoc document also inherits this page's
  // base URL, which is what makes the (already absolute) asset URLs resolve.
  await new Promise<void>((resolve) => {
    iframe.addEventListener("load", () => resolve(), { once: true });
    setTimeout(resolve, 5000);
  });

  const win = iframe.contentWindow;
  const doc = win?.document;
  if (!win || !doc) {
    iframe.remove();
    return;
  }

  // images must be decoded before the print snapshot is taken
  await waitForImages(doc);
  await new Promise((resolve) => setTimeout(resolve, 80));

  const cleanup = () => iframe.remove();
  win.addEventListener("afterprint", cleanup, { once: true });
  // fallback for browsers that never fire afterprint on the iframe
  setTimeout(cleanup, 120000);

  win.focus();
  win.print();
}

/**
 * Public entry point: download this flat's brochure. Uses the static file when
 * one is registered, otherwise generates one on the fly.
 */
export function downloadBrochure(flat: Flat): void {
  const staticPath = STATIC_BROCHURES[flat.id];
  if (staticPath) {
    downloadFile(
      new URL(getAssetPath(staticPath), document.baseURI).href,
      brochureFilename(flat)
    );
    return;
  }
  void printGeneratedBrochure(flat);
}
