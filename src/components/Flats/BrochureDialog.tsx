import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Flat, formatArea, formatPrice } from "../../utils/flats";
import {
  isValidEmail,
  isValidPhone,
  normalisePhone,
  saveLead,
} from "../../utils/leads";

type Props = {
  flat: Flat;
  onClose: () => void;
  /** Called only after the details are accepted and stored. */
  onSubmitted: () => void;
};

type Errors = Partial<Record<"name" | "phone" | "email" | "consent", string>>;

export default function BrochureDialog({ flat, onClose, onSubmitted }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const validate = (): Errors => {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Please enter your name";
    if (!isValidPhone(phone))
      next.phone = "Enter a 10-digit mobile number starting with 6–9";
    if (email.trim() && !isValidEmail(email))
      next.email = "That email doesn't look right";
    if (!consent) next.consent = "Please accept to continue";
    return next;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    saveLead({
      name: name.trim(),
      phone: normalisePhone(phone),
      email: email.trim(),
      unit: flat.unit,
      towerId: flat.towerId,
      towerName: flat.towerName,
      type: flat.type,
      area: flat.area,
      price: flat.price,
      status: flat.status,
      source: "brochure",
      consent: true,
      capturedAt: new Date().toISOString(),
    });
    onSubmitted();
  };

  const field =
    "w-full rounded-lg border border-sobha-sand bg-sobha-ivory px-3 py-2 text-sm text-sobha-ink outline-none transition-colors placeholder:text-sobha-bronze/60 focus:border-sobha-brass";

  return (
    <motion.div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-sobha-ink/75 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-sobha-sand bg-sobha-linen text-sobha-ink shadow-2xl"
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="border-b border-sobha-sand bg-sobha-ivory px-6 pb-4 pt-5">
          <p
            className="text-[10px] uppercase text-sobha-bronze"
            style={{ letterSpacing: "0.28em" }}
          >
            Residence brochure
          </p>
          <h2 className="mt-1 font-serif text-2xl text-sobha-ink">
            Share your details to download
          </h2>
          <p className="mt-2 text-xs text-sobha-bronze">
            {flat.towerName} · {flat.unit} · {flat.type} · {formatArea(flat.area)}{" "}
            · {formatPrice(flat.price)}
          </p>
        </div>

        <div className="flex flex-col gap-4 px-6 py-5">
          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] uppercase tracking-[0.18em] text-sobha-bronze">
              Name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Your full name"
              className={field}
            />
            {errors.name && (
              <span className="text-[11px] text-sobha-clay">{errors.name}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] uppercase tracking-[0.18em] text-sobha-bronze">
              Mobile
            </span>
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-sobha-sand bg-sobha-cream px-2.5 py-2 text-sm text-sobha-bronze">
                +91
              </span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="numeric"
                autoComplete="tel"
                maxLength={14}
                placeholder="10-digit mobile number"
                className={field}
              />
            </div>
            {errors.phone && (
              <span className="text-[11px] text-sobha-clay">{errors.phone}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[10px] uppercase tracking-[0.18em] text-sobha-bronze">
              Email <span className="normal-case tracking-normal">(optional)</span>
            </span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className={field}
            />
            {errors.email && (
              <span className="text-[11px] text-sobha-clay">{errors.email}</span>
            )}
          </label>

          <label className="flex items-start gap-2.5">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A15B]"
            />
            <span className="text-[11px] leading-relaxed text-sobha-bronze">
              I agree to be contacted about this residence, and to my details
              being kept for that purpose.
              {errors.consent && (
                <span className="mt-1 block text-sobha-clay">
                  {errors.consent}
                </span>
              )}
            </span>
          </label>
        </div>

        <div className="flex items-center gap-3 border-t border-sobha-sand bg-sobha-ivory px-6 py-4">
          <button
            type="submit"
            disabled={submitting}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-sobha-ink bg-sobha-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sobha-ivory transition-colors hover:bg-sobha-bark disabled:opacity-60"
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
            {submitting ? "Preparing…" : "Download brochure"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] uppercase text-sobha-bronze transition-colors hover:text-sobha-clay"
            style={{ letterSpacing: "0.2em" }}
          >
            Cancel
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
