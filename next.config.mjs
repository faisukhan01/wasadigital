/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  images: { unoptimized: true },
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client", "@prisma/adapter-libsql", "@libsql/client"],
    // Guarantee the seeded SQLite database, .env and the Prisma query engines are
    // physically present in every serverless bundle — Next's file tracing only
    // follows imports and would otherwise miss them at runtime on Vercel.
    outputFileTracingIncludes: {
      "/**": ["./prisma/dev.db", "./.env", "./node_modules/.prisma/client/**"],
    },
  },
};

export default nextConfig;
