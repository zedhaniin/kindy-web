import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kindy — Teman Online yang Lembut",
    short_name: "Kindy",
    description:
      "Ruang aman, ceria, dan bebas tekanan untuk check-in emosi, tugas ringan, notes, wellness, dan keuangan pribadi.",
    start_url: "/home",
    display: "standalone",
    background_color: "#F4F6F8",
    theme_color: "#006BA0",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
