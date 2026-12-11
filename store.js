// Penyimpanan data di browser (localStorage) – pengganti server.
const Store = (() => {
  const C = NAWN, KEY = "nawn_bookings", AK = "nawn_admin";
  const baca = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const tulis = (r) => localStorage.setItem(KEY, JSON.stringify(r));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const besok = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
  const jamKe = (s) => +s.slice(0, 2) + +s.slice(3, 5) / 60;
  const hhmm = (n) => `${String(Math.floor(n)).padStart(2, "0")}:${n % 1 ? "30" : "00"}`;
  const hari = (t) => new Date(t + "T00:00:00").getDay();
  const normHP = (t) => { const d = String(t || "").replace(/\D/g, ""); return d.startsWith("0") ? "62" + d.slice(1) : d; };
  const dpDari = (h) => Math.ceil((h * C.dpPersen) / 100 / 1000) * 1000;
  const kode = () => "NWN-" + [...crypto.getRandomValues(new Uint8Array(3))].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();

  function slots(tanggal, paketId) {
    const p = C.paket.find((x) => x.id === paketId);
    if (hari(tanggal) === 0) return { tutup: true, slots: [] };
    const ada = baca().filter((b) => b.tanggal === tanggal && b.status !== "Dibatalkan"), penuh = ada.length >= C.maksPesananPerHari, out = [];
    for (let s = C.jamMulai; s + p.durasi <= C.jamSelesai; s += 0.5) {
      const bentrok = ada.some((b) => s < jamKe(b.jam) + b.durasi && jamKe(b.jam) < s + p.durasi);
      out.push({ jam: hhmm(s), selesai: hhmm(s + p.durasi), tersedia: !penuh && !bentrok });
    }
    return { penuh, slots: out };
  }

  function buat(f) {
    const p = C.paket.find((x) => x.id === f.paketId), hp = normHP(f.telepon), orang = parseInt(f.jumlahOrang, 10);
    if (!p) throw new Error("Pilih paket terlebih dahulu.");
    if (!f.tanggal || f.tanggal < besok()) throw new Error("Pilih tanggal mulai besok.");
    if (hari(f.tanggal) === 0) throw new Error("Studio tutup hari Minggu.");
    if (!f.jam) throw new Error("Pilih jam pemotretan.");
    if (!f.nama || f.nama.trim().length < 3) throw new Error("Isi nama lengkap.");
    if (!/^628\d{8,12}$/.test(hp)) throw new Error("Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email || "")) throw new Error("Isi email yang valid.");
    if (!f.lokasi || !f.lokasi.trim()) throw new Error("Isi lokasi pemotretan.");
    if (!orang || orang < 1 || orang > p.maksOrang) throw new Error(`Jumlah orang untuk paket ini 1–${p.maksOrang}.`);
    const s = slots(f.tanggal, p.id).slots.find((x) => x.jam === f.jam);
    if (!s || !s.tersedia) throw new Error("Jam ini sudah terisi atau tanggal ini penuh. Pilih jam lain.");
    const b = { kode: kode(), paketId: p.id, layanan: p.layanan, paket: p.nama, durasi: p.durasi, harga: p.harga, dp: dpDari(p.harga), tanggal: f.tanggal, jam: f.jam, selesai: s.selesai,
      nama: f.nama.trim(), telepon: hp, email: f.email.trim(), lokasi: f.lokasi.trim().slice(0, 200), jumlahOrang: orang, catatan: (f.catatan || "").trim().slice(0, 500), status: "Menunggu DP", dibuatPada: new Date().toISOString() };
    tulis([...baca(), b]); return b;
  }

  const cari = (k, t) => baca().find((b) => b.kode === String(k || "").trim().toUpperCase() && b.telepon === normHP(t)) || null;
  const login = (pw) => (pw === C.adminPassword ? (sessionStorage.setItem(AK, "1"), true) : false);
  const isAdmin = () => sessionStorage.getItem(AK) === "1";
  const logout = () => sessionStorage.removeItem(AK);
  const semua = () => baca().sort((a, b) => b.dibuatPada.localeCompare(a.dibuatPada));
  const ubahStatus = (k, st) => tulis(baca().map((b) => (b.kode === k ? { ...b, status: st } : b)));
  const csv = () => {
    const ks = ["kode", "dibuatPada", "nama", "telepon", "email", "layanan", "paket", "durasi", "jumlahOrang", "tanggal", "jam", "selesai", "lokasi", "harga", "dp", "status", "catatan"];
    const e = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    return "\ufeff" + [ks.join(","), ...semua().map((b) => ks.map((x) => e(b[x])).join(","))].join("\r\n");
  };
  return { slots, buat, cari, login, isAdmin, logout, semua, ubahStatus, csv };
})();
