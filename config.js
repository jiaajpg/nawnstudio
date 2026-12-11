// ===== Ubah data bisnis di sini (password admin terlihat di file ini) =====
const o = (id, layanan, nama, durasi, maksOrang, harga, termasuk) => ({ id, layanan, nama, durasi, maksOrang, harga, termasuk });
const NAWN = {
  nama: "Nawn Photography",
  whatsapp: "6283850362552",
  adminPassword: "nazihah77",
  dpPersen: 30,          // DP dalam persen dari total
  maksPesananPerHari: 5, // Senin–Sabtu
  jamMulai: 7, jamSelesai: 17,
  // Harga dibedakan oleh durasi (jam) dan jumlah orang. Harga di bawah hanya contoh.
  paket: [
    o("potret-1", "Potret", "Solo", 1, 1, 500000, ["15 foto edit", "1 lokasi"]),
    o("potret-2", "Potret", "Duo", 2, 2, 850000, ["30 foto edit", "1 lokasi"]),
    o("potret-3", "Potret", "Grup Kecil", 3, 4, 1200000, ["45 foto edit", "2 lokasi"]),
    o("wisuda-1", "Wisuda", "Wisuda Solo", 1, 1, 450000, ["15 foto edit", "1 lokasi"]),
    o("wisuda-2", "Wisuda", "Wisuda Keluarga", 2, 5, 800000, ["30 foto edit", "1 lokasi"]),
    o("wisuda-3", "Wisuda", "Wisuda Rombongan", 3, 10, 1200000, ["50 foto edit", "2 lokasi"]),
    o("keluarga-1", "Keluarga", "Keluarga Inti", 1, 4, 700000, ["20 foto edit", "1 lokasi"]),
    o("keluarga-2", "Keluarga", "Keluarga Besar", 2, 8, 1100000, ["35 foto edit", "1 lokasi"]),
    o("keluarga-3", "Keluarga", "Reuni", 3, 15, 1600000, ["60 foto edit", "2 lokasi"]),
    o("prewed-1", "Prewedding", "Prewedding Singkat", 3, 2, 1800000, ["40 foto edit", "1 lokasi"]),
    o("prewed-2", "Prewedding", "Prewedding Lengkap", 5, 2, 2800000, ["70 foto edit", "2 lokasi", "Album"]),
    o("prewed-3", "Prewedding", "Prewedding Rombongan", 7, 6, 3800000, ["100 foto edit", "3 lokasi", "Album"]),
    o("nikah-1", "Pernikahan", "Akad", 4, 50, 3500000, ["100 foto edit", "1 fotografer"]),
    o("nikah-2", "Pernikahan", "Akad & Resepsi", 8, 150, 6000000, ["200 foto edit", "2 fotografer", "Album"]),
    o("produk-1", "Foto Produk", "Produk Dasar", 1, 2, 500000, ["10 produk", "Latar putih"]),
    o("produk-2", "Foto Produk", "Produk Lifestyle", 2, 3, 900000, ["20 produk", "Latar putih & lifestyle"]),
  ],
  statusList: ["Menunggu DP", "Terkonfirmasi", "Selesai", "Dibatalkan"],
};
