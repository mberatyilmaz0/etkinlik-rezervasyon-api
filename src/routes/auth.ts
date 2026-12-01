// Kayıt, giriş ve "ben kimim" adresleri
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../db";
import { JWT_GIZLI_ANAHTAR, TOKEN_SURESI } from "../ayarlar";
import { girisGerekli } from "../middleware/girisGerekli";

export const authRouter = Router();

// Kayıt isteğinde gelmesi gereken alanlar ve kuralları
const kayitSemasi = z.object({
  ad: z.string().trim().min(2, "Ad en az 2 karakter olmalı"),
  eposta: z.email("Geçerli bir e-posta adresi girin"),
  sifre: z.string().min(8, "Şifre en az 8 karakter olmalı"),
  rol: z.enum(["KATILIMCI", "ORGANIZATOR"]).optional(),
});

const girisSemasi = z.object({
  eposta: z.email("Geçerli bir e-posta adresi girin"),
  sifre: z.string().min(1, "Şifre boş olamaz"),
});

// Zod'un hata listesini kullanıcıya göstereceğimiz basit bir listeye çevirir
function hataMesajlari(hata: z.ZodError) {
  const mesajlar: string[] = [];

  for (const sorun of hata.issues) {
    mesajlar.push(sorun.message);
  }

  return mesajlar;
}

// Giriş yapan kullanıcı için token üretir
function tokenOlustur(kullaniciId: number, rol: string) {
  return jwt.sign({ kullaniciId: kullaniciId, rol: rol }, JWT_GIZLI_ANAHTAR, {
    expiresIn: TOKEN_SURESI,
  });
}

// POST /auth/kayit : yeni kullanıcı oluşturur
authRouter.post("/kayit", async (req, res) => {
  const sonuc = kayitSemasi.safeParse(req.body);

  if (!sonuc.success) {
    res.status(400).json({ hata: "Geçersiz veri", detaylar: hataMesajlari(sonuc.error) });
    return;
  }

  const ad = sonuc.data.ad;
  const eposta = sonuc.data.eposta.toLowerCase();
  const sifre = sonuc.data.sifre;
  const rol = sonuc.data.rol || "KATILIMCI";

  // Bu e-posta ile daha önce kayıt olunmuş mu?
  const mevcutKullanici = await prisma.kullanici.findUnique({
    where: { eposta: eposta },
  });

  if (mevcutKullanici) {
    res.status(409).json({ hata: "Bu e-posta adresi zaten kayıtlı" });
    return;
  }

  // Şifreyi düz metin olarak saklamıyoruz, hash'liyoruz
  const sifreHash = await bcrypt.hash(sifre, 10);

  const yeniKullanici = await prisma.kullanici.create({
    data: {
      ad: ad,
      eposta: eposta,
      sifreHash: sifreHash,
      rol: rol,
    },
  });

  const token = tokenOlustur(yeniKullanici.id, yeniKullanici.rol);

  res.status(201).json({
    token: token,
    kullanici: {
      id: yeniKullanici.id,
      ad: yeniKullanici.ad,
      eposta: yeniKullanici.eposta,
      rol: yeniKullanici.rol,
    },
  });
});

// POST /auth/giris : e-posta ve şifre doğruysa token döner
authRouter.post("/giris", async (req, res) => {
  const sonuc = girisSemasi.safeParse(req.body);

  if (!sonuc.success) {
    res.status(400).json({ hata: "Geçersiz veri", detaylar: hataMesajlari(sonuc.error) });
    return;
  }

  const eposta = sonuc.data.eposta.toLowerCase();
  const sifre = sonuc.data.sifre;

  const kullanici = await prisma.kullanici.findUnique({
    where: { eposta: eposta },
  });

  // E-posta yanlış da olsa şifre yanlış da olsa aynı mesajı veriyoruz.
  // Böylece dışarıdan biri hangi e-postaların kayıtlı olduğunu öğrenemez.
  if (!kullanici) {
    res.status(401).json({ hata: "E-posta veya şifre hatalı" });
    return;
  }

  const sifreDogru = await bcrypt.compare(sifre, kullanici.sifreHash);

  if (!sifreDogru) {
    res.status(401).json({ hata: "E-posta veya şifre hatalı" });
    return;
  }

  const token = tokenOlustur(kullanici.id, kullanici.rol);

  res.json({
    token: token,
    kullanici: {
      id: kullanici.id,
      ad: kullanici.ad,
      eposta: kullanici.eposta,
      rol: kullanici.rol,
    },
  });
});

// GET /auth/ben : giriş yapmış kullanıcının kendi bilgilerini döner
authRouter.get("/ben", girisGerekli, async (req, res) => {
  const kullanici = await prisma.kullanici.findUnique({
    where: { id: res.locals.kullaniciId },
  });

  if (!kullanici) {
    res.status(404).json({ hata: "Kullanıcı bulunamadı" });
    return;
  }

  res.json({
    id: kullanici.id,
    ad: kullanici.ad,
    eposta: kullanici.eposta,
    rol: kullanici.rol,
  });
});
