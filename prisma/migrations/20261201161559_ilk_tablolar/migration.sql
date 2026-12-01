-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('KATILIMCI', 'ORGANIZATOR');

-- CreateEnum
CREATE TYPE "EtkinlikDurumu" AS ENUM ('AKTIF', 'IPTAL');

-- CreateEnum
CREATE TYPE "RezervasyonDurumu" AS ENUM ('AKTIF', 'IPTAL');

-- CreateTable
CREATE TABLE "Kullanici" (
    "id" SERIAL NOT NULL,
    "ad" TEXT NOT NULL,
    "eposta" TEXT NOT NULL,
    "sifreHash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'KATILIMCI',
    "olusturulma" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Kullanici_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Etkinlik" (
    "id" SERIAL NOT NULL,
    "baslik" TEXT NOT NULL,
    "aciklama" TEXT NOT NULL,
    "sehir" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "tarih" TIMESTAMP(3) NOT NULL,
    "kapasite" INTEGER NOT NULL,
    "durum" "EtkinlikDurumu" NOT NULL DEFAULT 'AKTIF',
    "olusturulma" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organizatorId" INTEGER NOT NULL,

    CONSTRAINT "Etkinlik_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rezervasyon" (
    "id" SERIAL NOT NULL,
    "adet" INTEGER NOT NULL,
    "durum" "RezervasyonDurumu" NOT NULL DEFAULT 'AKTIF',
    "olusturulma" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "iptalTarihi" TIMESTAMP(3),
    "kullaniciId" INTEGER NOT NULL,
    "etkinlikId" INTEGER NOT NULL,

    CONSTRAINT "Rezervasyon_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kullanici_eposta_key" ON "Kullanici"("eposta");

-- AddForeignKey
ALTER TABLE "Etkinlik" ADD CONSTRAINT "Etkinlik_organizatorId_fkey" FOREIGN KEY ("organizatorId") REFERENCES "Kullanici"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rezervasyon" ADD CONSTRAINT "Rezervasyon_kullaniciId_fkey" FOREIGN KEY ("kullaniciId") REFERENCES "Kullanici"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rezervasyon" ADD CONSTRAINT "Rezervasyon_etkinlikId_fkey" FOREIGN KEY ("etkinlikId") REFERENCES "Etkinlik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
