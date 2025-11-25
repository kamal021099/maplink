// Asset helper for Electron compatibility
export const getAssetPath = (path: string): string => {
  // Remove leading slash if present
  const cleanPath = path.startsWith("/") ? path.substring(1) : path;

  // In Electron, we need relative paths
  if (typeof window !== "undefined" && window.location.protocol === "file:") {
    return `./${cleanPath}`;
  }

  // For development server, use absolute paths
  return `/${cleanPath}`;
};

export default getAssetPath;
