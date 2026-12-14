import type { MetadataRoute } from "next";

// Lets shoppers add the store to their phone's home screen with the Rosévia wreath icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rosévia",
    short_name: "Rosévia",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfcf9",
    theme_color: "#fdfcf9",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
