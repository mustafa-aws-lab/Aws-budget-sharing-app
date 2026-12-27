import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Homefolio — Shared household",
    short_name: "Homefolio",
    start_url: "/",
    display: "standalone",
    theme_color: "#0b2922",
    background_color: "#f8f7f2",
    icons: [192, 512].map((size) => ({
      src: `/homefolio-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
