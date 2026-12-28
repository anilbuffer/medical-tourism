import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        // Pictures the admin uploads in the portal (POST /media/images).
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        // YouTube video thumbnails used on procedure video cards.
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/treatments/medical-treatments',
        destination: '/treatments',
        permanent: true,
      },
      {
        source: '/cost',
        destination: '/treatment-costs',
        permanent: true,
      },
      {
        source: '/treatments/health-checkups',
        destination: '/treatments',
        permanent: true,
      },
      {
        source: '/treatments/wellness',
        destination: '/treatments',
        permanent: true,
      },
      {
        source: '/doctors/dr-jaswant-singh',
        destination: '/our-team/dr-jaswant-singh',
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        condition: {
          not: {
            path: "*.module.css",
          },
        },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
