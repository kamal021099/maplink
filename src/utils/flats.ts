// Flat inventory for the dummy Sobha gated community.
//
// The four residential towers on the map (g002..g005) are "building blocks":
// clicking one opens the flat list, and picking a flat opens its gallery.
//
// Photos live in src/assets/flats/ and are shared across flats for now, with
// the set sized to the flat type. vite-plugin-static-copy maps src/assets ->
// assets, so a file is served at "assets/flats/<file>" in dev and in the
// packaged app. To use per-flat photography later, drop the files in and point
// a flat's `images` at them (see imagesFor()).

export type FlatImage = {
  label: string;
  src: string; // path relative to the assets root (use getAssetPath)
  hint: string; // where the file lives on disk
};

export type FlatStatus = "Available" | "On Hold" | "Sold Out";

export type Flat = {
  id: string;
  towerId: string;
  towerName: string;
  unit: string; // "1201"
  floor: number;
  type: "2 BHK" | "3 BHK" | "4 BHK";
  area: number; // sq ft
  facing: string;
  price: number; // ₹
  status: FlatStatus;
  images: FlatImage[];
};

export type Tower = {
  id: string;
  name: string;
  slug: string;
  fromFloor: number;
  toFloor: number;
  perFloor: number;
};

/**
 * Tower plan. The floor range and units-per-floor drive both the flat list and
 * the "N FLATS" badge drawn on each roof by scripts/gen-dummy-map.mjs — keep the
 * two in sync when changing this (A: 24, B: 24, C: 20, D: 24).
 */
export const TOWERS: Tower[] = [
  { id: "g002", name: "Tower A", slug: "tower-a", fromFloor: 3, toFloor: 14, perFloor: 2 },
  { id: "g003", name: "Tower B", slug: "tower-b", fromFloor: 3, toFloor: 14, perFloor: 2 },
  { id: "g004", name: "Tower C", slug: "tower-c", fromFloor: 3, toFloor: 12, perFloor: 2 },
  { id: "g005", name: "Tower D", slug: "tower-d", fromFloor: 5, toFloor: 16, perFloor: 2 },
];

const FACINGS = ["East", "West", "North", "South"];

/** Photo library shipped with the dummy build (src/assets/flats/). */
const PHOTO_LABELS: Record<string, string> = {
  "flat-img1.png": "Living Room",
  "flat-img2.png": "Entry & Hallway",
  "flat-img3.png": "Dining Area",
  "flat-img4.png": "Balcony",
  "flat-img5.png": "Bathroom",
  "flat-img6.png": "Kitchen",
  "flat-img7.png": "Kids Bedroom",
  "flat-img8.png": "Master Bedroom",
  "flat-img9.png": "Living & Dining Hall",
  "flat-img10.png": "Living Room & TV Unit",
};

/** Photo set per flat size — bigger homes show more rooms. */
const PHOTOS_BY_TYPE: Record<Flat["type"], string[]> = {
  "2 BHK": [
    "flat-img1.png",
    "flat-img9.png",
    "flat-img6.png",
    "flat-img8.png",
    "flat-img5.png",
    "flat-img4.png",
  ],
  "3 BHK": [
    "flat-img1.png",
    "flat-img10.png",
    "flat-img3.png",
    "flat-img6.png",
    "flat-img8.png",
    "flat-img7.png",
    "flat-img5.png",
    "flat-img4.png",
  ],
  "4 BHK": [
    "flat-img1.png",
    "flat-img10.png",
    "flat-img9.png",
    "flat-img3.png",
    "flat-img2.png",
    "flat-img6.png",
    "flat-img8.png",
    "flat-img7.png",
    "flat-img5.png",
    "flat-img4.png",
  ],
};

function imagesFor(type: Flat["type"]): FlatImage[] {
  return PHOTOS_BY_TYPE[type].map((file) => ({
    label: PHOTO_LABELS[file] ?? file,
    src: `assets/flats/${file}`,
    hint: `src/assets/flats/${file}`,
  }));
}

function buildFlat(tower: Tower, floor: number, unitIndex: number): Flat {
  const band = floor - tower.fromFloor;
  const span = tower.toFloor - tower.fromFloor + 1;

  let type: Flat["type"];
  let area: number;
  if (band >= span - 2) {
    type = "4 BHK";
    area = 2480;
  } else if (band >= Math.floor(span * 0.45)) {
    type = "3 BHK";
    area = 1720;
  } else {
    type = "2 BHK";
    area = 1245;
  }

  const unit = `${floor}${String(unitIndex + 1).padStart(2, "0")}`;
  // ₹ / sq ft, with a small premium for higher floors
  const rate = 9200 + (tower.fromFloor % 4) * 180;
  const price = Math.round((area * rate * (1 + band * 0.006)) / 100000) * 100000;

  let status: FlatStatus = "Available";
  if ((floor * 3 + unitIndex) % 11 === 0) status = "On Hold";
  else if ((floor + unitIndex * 2) % 7 === 0) status = "Sold Out";

  const facing = FACINGS[(floor + unitIndex) % FACINGS.length];

  const images = imagesFor(type);

  return {
    id: `${tower.id}-${unit}`,
    towerId: tower.id,
    towerName: tower.name,
    unit,
    floor,
    type,
    area,
    facing,
    price,
    status,
    images,
  };
}

function buildAll(): Record<string, Flat[]> {
  const out: Record<string, Flat[]> = {};
  for (const tower of TOWERS) {
    const flats: Flat[] = [];
    // newest floors first reads better in a list
    for (let floor = tower.toFloor; floor >= tower.fromFloor; floor--) {
      for (let u = 0; u < tower.perFloor; u++) {
        flats.push(buildFlat(tower, floor, u));
      }
    }
    out[tower.id] = flats;
  }
  return out;
}

export const flatsByTower: Record<string, Flat[]> = buildAll();

export const TOWER_IDS = TOWERS.map((t) => t.id);

export const isResidentialTower = (id: string): boolean =>
  TOWERS.some((t) => t.id === id);

export const getTower = (id: string): Tower | undefined =>
  TOWERS.find((t) => t.id === id);

export const getFlats = (towerId: string): Flat[] => flatsByTower[towerId] ?? [];

export function towerStats(towerId: string) {
  const flats = getFlats(towerId);
  const available = flats.filter((f) => f.status === "Available");
  const prices = available.map((f) => f.price);
  return {
    total: flats.length,
    available: available.length,
    fromPrice: prices.length ? Math.min(...prices) : 0,
  };
}

/** ₹ 1.42 Cr / ₹ 96.5 L */
export function formatPrice(value: number): string {
  if (!value) return "—";
  if (value >= 10000000) return `₹ ${(value / 10000000).toFixed(2)} Cr`;
  return `₹ ${(value / 100000).toFixed(1)} L`;
}

export const formatArea = (sqft: number): string =>
  `${sqft.toLocaleString("en-IN")} sq ft`;

export const FLAT_TYPES = ["2 BHK", "3 BHK", "4 BHK"] as const;
