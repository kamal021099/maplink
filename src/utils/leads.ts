// Lead capture for gated downloads.
//
// A visitor who wants a brochure leaves their details first. The record keeps
// both who they are and what they asked for — the second half is the part that
// actually makes the capture useful (which tower, which unit type, which price
// band is drawing interest).
//
// WHERE THE DATA GOES: nothing here reaches a server until LEAD_ENDPOINT is
// set. Until then each lead is written to this device's localStorage only, so
// a gallery kiosk accumulates its own list and nothing lands centrally. See
// saveLead() below.

export type LeadSource = "brochure";

export type Lead = {
  name: string;
  phone: string;
  email: string;
  /** What the visitor asked for — the analytics payload. */
  unit: string;
  towerId: string;
  towerName: string;
  type: string;
  area: number;
  price: number;
  status: string;
  source: LeadSource;
  consent: boolean;
  capturedAt: string;
};

/**
 * POST endpoint for captured leads (CRM, Google Sheet webhook, form service…).
 *
 * Leave empty to keep leads on this device. Set it to a URL and every lead is
 * POSTed as JSON in addition to being stored locally.
 */
export const LEAD_ENDPOINT = "";

const STORE_KEY = "maplink.leads";

/** Locally stored leads, newest last. Used by the kiosk export path. */
export function readLeads(): Lead[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Lead[]) : [];
  } catch {
    return [];
  }
}

export function saveLead(lead: Lead): void {
  // Always keep a local copy, so a failed upload doesn't lose the lead.
  try {
    const existing = readLeads();
    existing.push(lead);
    localStorage.setItem(STORE_KEY, JSON.stringify(existing));
  } catch {
    // storage disabled or full — the POST below is the durable path
  }

  if (!LEAD_ENDPOINT) {
    console.warn(
      "[leads] LEAD_ENDPOINT is not configured, so this lead was stored only on this device. " +
        "It will not reach you centrally, and the consent given on the form cannot be acted on. " +
        "Set LEAD_ENDPOINT in src/utils/leads.ts before collecting details from real visitors.",
      lead
    );
    return;
  }

  void fetch(LEAD_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
  }).catch((error) => {
    console.error("[leads] upload failed; the lead is still stored on this device", error);
  });
}

/** Strips spaces, dashes and a +91 / 0 prefix so only the 10 digits remain. */
export const normalisePhone = (raw: string): string =>
  raw.replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)/, "");

export const isValidPhone = (raw: string): boolean =>
  /^[6-9]\d{9}$/.test(normalisePhone(raw));

export const isValidEmail = (raw: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
