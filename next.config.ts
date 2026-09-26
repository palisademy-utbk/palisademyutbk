// @ts-ignore-next-line - Next is a project dependency; editor may report this before install or in a partial workspace.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  sassOptions: {
    // Bootstrap 5.3 masih memakai @import & fungsi warna global Sass.
    // Warning deprecation-nya ratusan baris dan menutupi log penting, jadi
    // dibungkam sampai Bootstrap bermigrasi ke @use (output CSS tidak berubah).
    silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function", "legacy-js-api"],
    quietDeps: true,
  },

  images: {
    // Avatar Google & aset Supabase Storage
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },

  experimental: {
    // Server action dipakai untuk setup profil, simpan jawaban, beli premium.
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
