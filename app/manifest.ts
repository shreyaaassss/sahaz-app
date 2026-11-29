import type { MetadataRoute } from "next";

/** Installable on a phone's home screen, opening straight into the app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sahaz · Voice-first accessibility companion",
    short_name: "Sahaz",
    description: "Accessible cab, step-free pickup and hospital help with one request, by voice, text or symbols.",
    start_url: "/home",
    display: "standalone",
    orientation: "any",
    background_color: "#faf6ef",
    theme_color: "#0e4f4a",
    lang: "en-IN",
    categories: ["accessibility", "health", "travel"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Talk to Sahaz", url: "/assistant" },
      { name: "My trips", url: "/trips" },
    ],
  };
}
