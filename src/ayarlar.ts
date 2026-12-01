// Uygulama ayarları: .env dosyasından okunur
import "dotenv/config";

const jwtGizliAnahtar = process.env.JWT_SECRET;

if (!jwtGizliAnahtar) {
  throw new Error("JWT_SECRET bulunamadı. .env dosyasını kontrol et.");
}

// Giriş tokenlarını imzalamak ve doğrulamak için kullanılan gizli anahtar
export const JWT_GIZLI_ANAHTAR: string = jwtGizliAnahtar;

// Token ne kadar süre geçerli olsun
export const TOKEN_SURESI = "7d";
