import "dotenv/config";
import express from "express";
import { prisma } from "./db";

const app = express();

// Gelen isteklerdeki JSON gövdesini okuyabilmek için
app.use(express.json());

// Sağlık kontrolü: sunucu ve veritabanı çalışıyor mu?
app.get("/health", async (req, res) => {
  try {
    // Veritabanına en basit sorguyu gönderiyoruz
    await prisma.$queryRaw`SELECT 1`;

    res.json({ durum: "çalışıyor", veritabani: "bağlı" });
  } catch (hata) {
    console.error("Veritabanına bağlanılamadı:", hata);

    res.status(503).json({ durum: "çalışıyor", veritabani: "bağlanamadı" });
  }
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});
