import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Flat, formatArea, formatPrice } from "../../utils/flats";
import { getAssetPath } from "../../utils/assets";

type Props = {
  flat: Flat;
  onClose: () => void;
  /** Opens the details gate; the download happens once it is satisfied. */
  onDownloadBrochure?: (flat: Flat) => void;
};

/** Shown until a real photo exists at the declared path. */
function ImagePlaceholder({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-sobha-bark via-sobha-ink to-[#1B1714] px-6 text-center">
      <svg
        width="42"
        height="42"
        viewBox="0 0 24 24"
        fill="none"
        className="text-sobha-brass/60"
      >
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="8.5" cy="9.5" r="1.6" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M4 17l4.5-4.5 3.5 3.5 3-3L20 17"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="font-serif text-lg text-sobha-champagne">{label}</p>
      <p className="text-[10px] uppercase tracking-[0.2em] text-sobha-bronze">
        Image coming soon
      </p>
      <code className="max-w-full truncate rounded bg-black/30 px-2 py-1 text-[10px] text-sobha-bronze">
        {hint}
      </code>
    </div>
  );
}

export default function FlatGallery({
  flat,
  onClose,
  onDownloadBrochure,
}: Props) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const total = flat.images.length;
  const current = flat.images[index];

  // reset when switching flats
  useEffect(() => {
    setIndex(0);
    setFailed(false);
  }, [flat.id]);

  const go = (dir: number) =>
    setIndex((i) => (i + dir + total) % total);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-sobha-ink/75 p-4 backdrop-blur-sm sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sobha-sand bg-sobha-linen shadow-2xl md:flex-row"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* image side */}
        <div className="relative flex min-h-[240px] min-w-0 flex-1 flex-col bg-sobha-ink md:min-h-[440px]">
          <div className="relative flex-1 overflow-hidden">
            {failed ? (
              <ImagePlaceholder label={current.label} hint={current.hint} />
            ) : (
              <img
                key={current.src}
                src={getAssetPath(current.src)}
                alt={`${flat.towerName} ${flat.unit} — ${current.label}`}
                className="h-full w-full object-cover"
                onError={() => setFailed(true)}
              />
            )}

            {total > 1 && (
              <>
                <button
                  onClick={() => {
                    setFailed(false);
                    go(-1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-sobha-ivory/85 text-sobha-ink shadow transition-colors hover:bg-sobha-ivory"
                >
                  <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
                    <path
                      d="M8 1L1 8l7 7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    setFailed(false);
                    go(1);
                  }}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-sobha-ivory/85 text-sobha-ink shadow transition-colors hover:bg-sobha-ivory"
                >
                  <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
                    <path
                      d="M1 1l7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </>
            )}

            <span className="absolute bottom-3 left-3 rounded-full bg-sobha-ink/75 px-3 py-1 text-[10px] font-medium text-sobha-champagne">
              {current.label} · {index + 1}/{total}
            </span>
          </div>

          {/* thumbnails */}
          {total > 1 && (
            <div className="flex gap-2 overflow-x-auto bg-sobha-bark px-3 py-3">
              {flat.images.map((img, i) => (
                <button
                  key={img.src}
                  onClick={() => {
                    setFailed(false);
                    setIndex(i);
                  }}
                  className={`shrink-0 rounded-md border-2 px-2.5 py-1.5 text-[10px] transition-colors ${
                    i === index
                      ? "border-sobha-brass text-sobha-champagne"
                      : "border-sobha-brass/20 text-sobha-champagne/50 hover:border-sobha-brass/60"
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details side */}
        <div className="flex w-full flex-col p-6 text-sobha-ink md:w-[300px] md:shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className="text-[10px] uppercase text-sobha-bronze"
                style={{ letterSpacing: "0.28em" }}
              >
                {flat.towerName}
              </p>
              <h3 className="mt-1 font-serif text-3xl text-sobha-ink">
                {flat.unit}
              </h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Close gallery"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sobha-bronze transition-colors hover:bg-sobha-cream hover:text-sobha-clay"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 1l12 12M13 1L1 13"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            {[
              ["Type", flat.type],
              ["Floor", String(flat.floor)],
              ["Area", formatArea(flat.area)],
              ["Facing", flat.facing],
              ["Status", flat.status],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between border-b border-sobha-sand pb-2"
              >
                <span className="text-sobha-bronze">{label}</span>
                <span className="font-medium text-sobha-ink">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-sobha-sand bg-sobha-cream/70 px-4 py-3">
            <p className="text-[10px] uppercase text-sobha-bronze" style={{ letterSpacing: "0.2em" }}>
              Price
            </p>
            <p className="mt-1 font-serif text-2xl text-sobha-ink">
              {formatPrice(flat.price)}
            </p>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-6">
            <button
              onClick={() => onDownloadBrochure?.(flat)}
              className="flex items-center justify-center gap-2 rounded-lg border border-sobha-ink bg-sobha-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sobha-ivory transition-colors hover:bg-sobha-bark"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Download brochure
            </button>
            <button
              onClick={onClose}
              className="text-center text-[11px] uppercase text-sobha-bronze transition-colors hover:text-sobha-clay"
              style={{ letterSpacing: "0.25em" }}
            >
              Back to list
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
