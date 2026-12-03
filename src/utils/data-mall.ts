type Coordinate = {
  x: number;
  y: number;
};
type Vertices = {
  [key: string]: Coordinate;
};

export const vertices: Vertices = {
  V1: { x: 634, y: 434 },
  V2: { x: 644, y: 452 },
  V3: { x: 650, y: 460 },
  V4: { x: 702, y: 547 },
  V5: { x: 814, y: 407 },
  V6: { x: 872, y: 391 },
  V7: { x: 539, y: 499 },
  V8: { x: 443, y: 540 },
  V9: { x: 847, y: 377 },
  V10: { x: 995, y: 377 },
  V11: { x: 1036, y: 377 },
  V12: { x: 1041, y: 424 },
  V13: { x: 991, y: 541 },
  V14: { x: 791, y: 685 },
  V15: { x: 677, y: 716 },
  V16: { x: 613, y: 725 },
  V17: { x: 312, y: 693 },
  V18: { x: 249, y: 700 },
  V19: { x: 279, y: 662 },
  V20: { x: 313, y: 606 },
  V21: { x: 472, y: 526 },
};

export const edges: string =
  "1 2 2 3 3 4 3 5 5 6 2 7 7 8 7 21 21 8 8 20 20 19 19 18 19 17 17 16 16 15 15 14 14 13 13 12 12 11 11 10 10 6 6 7";

export const vertexMap: {
  [key: string]: string;
} = {
  g050: "V1",
  g450: "V4",
  g310: "V8",
  g365: "V5",
  g370: "V6",
  // vd: "V9",
  g130: "V10",
  g172: "V13",
  g225: "V15",
  g230: "V16",
  g010: "V18",
  g020: "V20",
  g040: "V21",
};

export const idMap: {
  [key: string]: string;
} = {
  g050: "Carrefour",
  g450: "Zara",
  g310: "NewYorker",
  g365: "LC",
  g370: "Dr. Max",
  // vd: "Dedeman",
  g130: "Sinsay",
  g172: "House",
  g225: "Pull & Bear",
  g230: "Bershka",
  g010: "Reserved",
  g020: "Lefties",
  g040: "C C C",
};
export const locations: {
  [key: string]: string;
} = {
  V1: "Carrefour",
  V4: "Zara",
  V8: "NewYorker",
  V5: "LC",
  V6: "Dr. Max",
  V9: "Dedeman",
  V10: "Sinsay",
  V13: "House",
  V15: "Pull & Bear",
  V16: "Bershka",
  V18: "Reserved",
  V20: "Lefties",
  V21: "C C C",
};

export const offers = [
  { brandName: "Zara", code: "g450", offerPercent: 30, offerType: "upto" },
  { brandName: "NewYorker", code: "g310", offerPercent: 25, offerType: "flat" },
  { brandName: "Sinsay", code: "g130", offerPercent: 40, offerType: "upto" },
  {
    brandName: "Pull & Bear",
    code: "g225",
    offerPercent: 20,
    offerType: "flat",
  },
  { brandName: "Carrefour", code: "g050", offerPercent: 15, offerType: "upto" },
  { brandName: "Dr. Max", code: "g370", offerPercent: 10, offerType: "flat" },
];

export const categorizedBrands = {
  all: {
    label: "All Brands",
    brands: [
      { code: "g050", name: "Carrefour" },
      { code: "g450", name: "Zara" },
      { code: "g310", name: "NewYorker" },
      { code: "g365", name: "LC" },
      { code: "g370", name: "Dr. Max" },
      // { code: "vd", name: "Dedeman" },
      { code: "g130", name: "Sinsay" },
      { code: "g172", name: "House" },
      { code: "g225", name: "Pull & Bear" },
      { code: "g230", name: "Bershka" },
      { code: "g010", name: "Reserved" },
      { code: "g020", name: "Lefties" },
      { code: "g040", name: "C C C" },
    ],
  },
  fashionApparel: {
    label: "Fashion & Apparel",
    brands: [
      { code: "g450", name: "Zara" },
      { code: "g310", name: "NewYorker" },
      { code: "g130", name: "Sinsay" },
      { code: "g172", name: "House" },
      { code: "g225", name: "Pull & Bear" },
      { code: "g230", name: "Bershka" },
      { code: "g010", name: "Reserved" },
      { code: "g020", name: "Lefties" },
    ],
  },
  homeLifestyle: {
    label: "Home & Lifestyle",
    brands: [
      { code: "g050", name: "Carrefour" },
      { code: "g365", name: "LC" },
      // { code: "vd", name: "Dedeman" },
      { code: "g040", name: "C C C" },
    ],
  },
  pharmacyHealth: {
    label: "Pharmacy & Health",
    brands: [{ code: "g370", name: "Dr. Max" }],
  },
};
