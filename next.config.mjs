/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  // This helps Next.js/Turbopack locate the Prisma Client correctly
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
