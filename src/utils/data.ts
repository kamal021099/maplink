// Routing data shim — the app currently loads the dummy gated-community map.
// Swap back to the original mall by re-exporting from "./data-mall" instead,
// and pointing the Map import in App.tsx at "./assets/mapplic.svg".
export * from "./dummy-data";