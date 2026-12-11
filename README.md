# Nawn Photography – Website Booking (HTML murni, tanpa Node.js)

## Cara menjalankan di VS Code
1. Pasang ekstensi "Live Server" (Ritwick Dey) di VS Code.
2. Buka folder ini, klik kanan index.html > Open with Live Server.
3. Halaman admin: tambahkan /admin.html di alamat yang sama.

## Penting
- Data pesanan disimpan di browser (localStorage), jadi hanya terlihat di browser dan alamat yang sama.
  Buka halaman pelanggan dan admin lewat alamat yang sama (jangan campur localhost dengan 127.0.0.1).
- Menghapus data browser akan menghapus pesanan.
- Password admin ada di config.js dan bisa dilihat siapa pun yang membuka file ini. Cukup untuk demo, tidak aman untuk bisnis nyata.

## Mengubah isi
config.js: nama, WhatsApp, password, persen DP, jam buka, batas pesanan per hari, daftar paket dan harga.
Gambar ada di folder img (logo.png, logo-light.png, qris.png).
