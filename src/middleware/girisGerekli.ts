// Giriş kontrolü
// Bu middleware'i eklediğimiz adreslere sadece giriş yapmış kullanıcılar ulaşabilir.
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_GIZLI_ANAHTAR } from "../ayarlar";

export function girisGerekli(req: Request, res: Response, next: NextFunction) {
  // Token, istekte "Authorization: Bearer <token>" başlığıyla gelir
  const baslik = req.headers.authorization;

  if (!baslik || !baslik.startsWith("Bearer ")) {
    res.status(401).json({ hata: "Giriş yapmanız gerekiyor" });
    return;
  }

  // "Bearer " kısmını atıp sadece token'ı alıyoruz
  const token = baslik.substring("Bearer ".length);

  try {
    // Token'ın imzası ve süresi burada kontrol edilir. Geçersizse hata fırlatır.
    const icerik = jwt.verify(token, JWT_GIZLI_ANAHTAR);

    if (typeof icerik === "string") {
      res.status(401).json({ hata: "Geçersiz token" });
      return;
    }

    // Kullanıcı bilgisini sonraki fonksiyonların okuyabilmesi için saklıyoruz
    res.locals.kullaniciId = icerik.kullaniciId;
    res.locals.rol = icerik.rol;

    next();
  } catch (hata) {
    res.status(401).json({ hata: "Token geçersiz veya süresi dolmuş" });
  }
}
