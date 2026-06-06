import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Use the direct URL here, as Prisma CLI needs it for schema operations
    url: process.env["DIRECT_URL"],
  },
});
