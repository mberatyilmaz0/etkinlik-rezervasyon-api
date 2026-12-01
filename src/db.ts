// Veritabanı bağlantısı
// Uygulamanın her yerinde bu tek "prisma" nesnesini kullanıyoruz.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

const veritabaniAdresi = process.env.DATABASE_URL;

if (!veritabaniAdresi) {
  throw new Error("DATABASE_URL bulunamadı. .env dosyasını kontrol et.");
}

const adapter = new PrismaPg({ connectionString: veritabaniAdresi });

export const prisma = new PrismaClient({ adapter });
