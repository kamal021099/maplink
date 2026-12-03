import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Flat,
  FLAT_TYPES,
  formatArea,
  formatPrice,
  getFlats,
  getTower,
  towerStats,
} from "../../utils/flats";

type Props = {
  towerId: string;
  activeFlatId?: string | null;
  onClose: () => void;
  onSelectFlat: (flat: Flat) => void;
  onSetStart?: (id: string) => void;
  onSetDestination?: (id: string) => void;
  /** Opens the details gate; the download happens once it is satisfied. */
  onDownloadBrochure?: (flat: Flat) => void;
};

const STATUS_STYLES: Record<Flat["status"], string> = {
  Available: "bg-sobha-sage/30 text-sobha-bark border-sobha-sage",
  "On Hold": "bg-sobha-champagne/60 text-sobha-bronze border-sobha-brass/70",
  "Sold Out": "bg-sobha-cream text-sobha-bronze border-sobha-sand",
};

export default function FlatList({
  towerId,
  activeFlatId,
  onClose,
  onSelectFlat,
  onSetStart,
  onSetDestination,
  onDownloadBrochure,
}: Props) {
  const tower = getTower(towerId);
  const flats = useMemo(() => getFlats(towerId), [towerId]);
  const stats = useMemo(() => towerStats(towerId), [towerId]);

  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [availableOnly, setAvailableOnly] = useState(false);

  const visible = flats.filter((f) => {
    if (typeFilter !== "All" && f.type !== typeFilter) return false;
    if (availableOnly && f.status !== "Available") return false;
    return true;
  });

  if (!tower) return null;

  return (
    <motion.aside
      className="fixed right-8 top-8 bottom-8 z-50 flex w-[380px] max-w-[calc(100vw-4rem)] flex-col overflow-hidden rounded-2xl border border-sobha-sand bg-sobha-linen text-sobha-ink shadow-2xl"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* header */}
      <div className="border-b border-sobha-sand bg-sobha-ivory px-5 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className="text-[10px] uppercase text-sobha-bronze"
              style={{ letterSpacing: "0.28em" }}
            >
              Residences
            </p>
            <h2 className="mt-1 font-serif text-2xl text-sobha-ink">
              {tower.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close flat list"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sobha-bronze transition-colors hover:bg-sobha-cream hover:text-sobha-clay"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 1l12 12M13 1L1 13"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p className="mt-2 text-xs text-sobha-bronze">
          {stats.available} of {stats.total} available
          {stats.fromPrice ? <> · from {formatPrice(stats.fromPrice)}</> : null}
        </p>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => onSetStart?.(towerId)}
            className="flex-1 rounded-lg border border-sobha-brass bg-transparent py-2 text-[11px] font-semibold text-sobha-bronze transition-colors hover:bg-sobha-champagne/50 hover:text-sobha-ink"
          >
            Start here
          </button>
          <button
            onClick={() => onSetDestination?.(towerId)}
            className="flex-1 rounded-lg border border-sobha-ink bg-sobha-ink py-2 text-[11px] font-semibold text-sobha-ivory transition-colors hover:bg-sobha-bark"
          >
            Directions here
          </button>
        </div>
      </div>

      {/* filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-sobha-sand px-5 py-3">
        {["All", ...FLAT_TYPES].map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              typeFilter === t
                ? "border-sobha-ink bg-sobha-ink text-sobha-ivory"
                : "border-sobha-sand text-sobha-bronze hover:border-sobha-brass hover:text-sobha-ink"
            }`}
          >
            {t}
          </button>
        ))}
        <button
          onClick={() => setAvailableOnly((v) => !v)}
          className={`ml-auto rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
            availableOnly
              ? "border-sobha-sage bg-sobha-sage text-sobha-bark"
              : "border-sobha-sand text-sobha-bronze hover:border-sobha-brass hover:text-sobha-ink"
          }`}
        >
          Available
        </button>
      </div>

      {/* list */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {visible.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-sobha-bronze">
            No flats match this filter.
          </p>
        )}

        {visible.map((flat) => {
          const isActive = flat.id === activeFlatId;
          return (
            <div
              key={flat.id}
              className={`mb-2 overflow-hidden rounded-xl border transition-all ${
                isActive
                  ? "border-sobha-brass bg-sobha-champagne/40"
                  : "border-sobha-sand/70 bg-sobha-ivory/60 hover:border-sobha-brass hover:bg-sobha-cream/70"
              }`}
            >
              {/* Primary action — opens the gallery for this flat. */}
              <button
                onClick={() => onSelectFlat(flat)}
                aria-label={`View ${flat.unit}, ${flat.type}, floor ${flat.floor}`}
                className="flex w-full items-center gap-3 px-3 py-3 text-left"
              >
                <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-sobha-ink text-sobha-ivory">
                  <span className="text-[9px] uppercase leading-none opacity-60">
                    Fl
                  </span>
                  <span className="text-[13px] font-bold leading-tight">
                    {flat.floor}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-sobha-ink">
                      {flat.unit}
                    </span>
                    <span className="rounded bg-sobha-champagne/70 px-1.5 py-0.5 text-[10px] font-medium text-sobha-bark">
                      {flat.type}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-sobha-bronze">
                    {formatArea(flat.area)} · {flat.facing} facing
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[12px] font-semibold text-sobha-ink">
                    {formatPrice(flat.price)}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${STATUS_STYLES[flat.status]}`}
                  >
                    {flat.status}
                  </span>
                </div>
              </button>

              {/* Secondary action — a sibling of the card button, not nested. */}
              <div className="flex items-center justify-between border-t border-sobha-sand/60 px-3 py-1.5">
                <span className="text-[10px] uppercase tracking-[0.14em] text-sobha-bronze/70">
                  {flat.images.length} photos
                </span>
                <button
                  onClick={() => onDownloadBrochure?.(flat)}
                  aria-label={`Download brochure for ${flat.towerName} ${flat.unit}`}
                  className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sobha-bronze transition-colors hover:bg-sobha-champagne/60 hover:text-sobha-ink"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Brochure
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-sobha-sand bg-sobha-ivory px-5 py-3">
        <p className="text-[10px] uppercase text-sobha-bronze" style={{ letterSpacing: "0.2em" }}>
          Tap a flat to view images
        </p>
      </div>
    </motion.aside>
  );
}
