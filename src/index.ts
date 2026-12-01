import "dotenv/config";
import express from "express";
import { Request, Response, NextFunction } from "express";
import { prisma } from "./db";
import { authRouter } from "./routes/auth";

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

// Kayıt ve giriş adresleri: /auth/kayit, /auth/giris, /auth/ben
app.use("/auth", authRouter);

// Genel hata yakalayıcı: yukarıdaki adreslerde beklenmeyen bir hata olursa buraya düşer
app.use((hata: any, req: Request, res: Response, next: NextFunction) => {
  // Gönderilen JSON bozuksa
  if (hata.type === "entity.parse.failed") {
    res.status(400).json({ hata: "Gönderilen JSON geçersiz" });
    return;
  }

  console.error("Beklenmeyen hata:", hata);
  res.status(500).json({ hata: "Sunucuda bir hata oluştu" });
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});
