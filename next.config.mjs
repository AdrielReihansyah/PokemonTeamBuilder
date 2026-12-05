/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["172.16.0.2", "localhost", "127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [new URL("https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
