import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Bootstrap 5.3 masih memakai @import & fungsi warna global Sass.
  // Warning deprecation-nya sangat banyak dan menutupi log penting, jadi
  // dibungkam sampai Bootstrap bermigrasi ke @use (tidak mengubah output CSS).
  sassOptions: {
    silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
    quietDeps: true,
  },

  images: {
    // Avatar Google & aset eksternal lain yang mungkin dipakai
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
