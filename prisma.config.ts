// Prisma ayarları: şema dosyasının yeri ve veritabanı adresi
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Adres .env dosyasındaki DATABASE_URL'den okunur, kodda yazmaz
    url: env("DATABASE_URL"),
  },
});
