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
};

export const edges: string = "1 2 2 3 3 4 3 5 5 6 2 7 7 8";

export const vertexMap: {
  [key: string]: string;
} = {
  g050: "V1",
  g450: "V4",
  g310: "V8",
  g365: "V5",
  g370: "V6",
};

export const idMap: {
  [key: string]: string;
} = {
  g050: "Carrefour",
  g450: "Zara",
  g310: "NewYorker",
  g365: "LC",
  g370: "Dr. Max",
};
export const locations: {
  [key: string]: string;
} = {
  V1: "Carrefour",
  V4: "Zara",
  V8: "NewYorker",
  V5: "LC",
  V6: "Dr. Max",
};
