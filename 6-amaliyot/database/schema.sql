-- Mehr Boshpana bazasi tuzilmasi
CREATE DATABASE IF NOT EXISTS boshpana CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE boshpana;

DROP TABLE IF EXISTS arizalar;
DROP TABLE IF EXISTS hayvonlar;
DROP TABLE IF EXISTS turlar;

-- Hayvon turlari
CREATE TABLE turlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(50) NOT NULL UNIQUE
);

-- Hayvonlar: har bir hayvon bitta turga tegishli (tur_id)
CREATE TABLE hayvonlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(100) NOT NULL,
  tur_id INT NOT NULL,
  yosh INT NOT NULL,
  mavjud BOOLEAN NOT NULL DEFAULT TRUE,
  rasm VARCHAR(255) NOT NULL DEFAULT 'rasmlar/default.jpg',
  teglar VARCHAR(255) NOT NULL DEFAULT '',
  tavsif TEXT,
  yaratilgan DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hayvon_tur FOREIGN KEY (tur_id) REFERENCES turlar(id),
  CONSTRAINT chk_yosh CHECK (yosh >= 0)
);

-- Asrab olish arizalari
CREATE TABLE arizalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ism VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telefon VARCHAR(20) NOT NULL,
  yosh INT,
  tashrif_sanasi DATE,
  tur_id INT NOT NULL,
  yashash_joyi ENUM('hovli', 'kvartira') NOT NULL DEFAULT 'hovli',
  tajriba TEXT NOT NULL,
  yaratilgan DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ariza_tur FOREIGN KEY (tur_id) REFERENCES turlar(id)
);