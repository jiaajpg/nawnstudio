const $ = (i) => document.getElementById(i), rp = (n) => "Rp " + n.toLocaleString("id-ID");
const tgl = (s) => new Date(s + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const el = (t, p = {}, k = []) => { const n = document.createElement(t); for (const [a, v] of Object.entries(p)) a === "text" ? (n.textContent = v) : n.setAttribute(a, v); n.append(...k); return n; };
let CFG, st = { jam: "", selesai: "" };
const pk = () => CFG.paket.find((p) => p.id === $("pilih").value);
const dp = (h) => Math.ceil((h * CFG.dpPersen) / 100 / 1000) * 1000;
const wa = (b) => `https://wa.me/${CFG.whatsapp}?text=` + encodeURIComponent(`Halo ${CFG.nama}, saya ${b.nama}. Saya sudah membayar DP ${rp(b.dp)} untuk pesanan ${b.kode}. Berikut bukti pembayarannya.`);

function tabs(cat) {
  const cats = ["Semua", ...new Set(CFG.paket.map((p) => p.layanan))];
  $("tabs").replaceChildren(...cats.map((c) => { const b = el("button", { class: "tab", type: "button", "aria-selected": String(c === cat), text: c }); b.onclick = () => tabs(c); return b; }));
  $("paket-list").replaceChildren(...CFG.paket.filter((p) => cat === "Semua" || p.layanan === cat).map((p, i) => {
    const b = el("a", { class: "btn ghost", href: "#booking", text: "Pilih paket" });
    b.onclick = () => { $("pilih").value = p.id; onPaket(); };
    return el("article", { class: "card", style: "--i:" + i }, [el("span", { class: "meta", text: p.layanan }), el("h3", { text: p.nama }),
      el("span", { class: "meta", text: `${p.durasi} jam · maks. ${p.maksOrang} orang` }), el("ul", {}, p.termasuk.map((t) => el("li", { text: t }))),
      el("div", { class: "price", text: rp(p.harga) }), b]);
  }));
}

function summary() {
  const p = pk();
  $("s-paket").textContent = p ? p.nama : "-"; $("s-durasi").textContent = p ? p.durasi + " jam" : "-"; $("s-orang").textContent = p ? p.maksOrang : "-";
  $("s-total").textContent = p ? rp(p.harga) : "Rp 0"; $("s-dp").textContent = p ? rp(dp(p.harga)) : "Rp 0";
  $("s-jadwal").textContent = st.jam ? `${tgl($("tanggal").value)}, ${st.jam}–${st.selesai}` : "-";
}
function onPaket() { const p = pk(); if (p) $("orang").max = p.maksOrang; loadSlots(); }

async function loadSlots() {
  st = { jam: "", selesai: "" }; summary(); $("slots").replaceChildren();
  const d = $("tanggal").value, p = pk(); if (!d || !p) return;
  const r = Store.slots(d, p.id);
  if (r.tutup) return ($("slot-hint").textContent = "Studio tutup hari Minggu. Pilih Senin–Sabtu.");
  if (r.penuh) return ($("slot-hint").textContent = "Pesanan tanggal ini sudah penuh. Pilih tanggal lain.");
  $("slot-hint").textContent = `Pilih jam mulai (sesi ${p.durasi} jam). Jam yang dicoret sudah terisi.`;
  $("slots").replaceChildren(...r.slots.map((s) => { const b = el("button", { class: "slot", type: "button", "aria-pressed": "false", text: s.jam }); b.disabled = !s.tersedia;
    b.onclick = () => { document.querySelectorAll(".slot").forEach((x) => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", "true"); st = { jam: s.jam, selesai: s.selesai }; summary(); }; return b; }));
}

function receipt(box, b, judul) {
  const dl = el("dl"); [["Nama", b.nama], ["Paket", `${b.layanan} – ${b.paket}`], ["Jadwal", `${tgl(b.tanggal)}, ${b.jam}–${b.selesai}`], ["Jumlah orang", b.jumlahOrang], ["Lokasi", b.lokasi], ["Total", rp(b.harga)], ["DP", rp(b.dp)]]
    .forEach(([k, v]) => dl.append(el("dt", { text: k }), el("dd", { text: String(v) })));
  const k = [el("h3", { text: judul }), el("div", { class: "kode", text: b.kode }), el("span", { class: "badge", text: b.status }), dl];
  if (b.status === "Menunggu DP") k.push(el("div", { class: "bayar" }, [el("img", { src: "img/qris.png", alt: "QRIS pembayaran DP" }),
    el("div", {}, [el("p", { text: `Scan QRIS ini dan bayar DP ${rp(b.dp)}. Setelah itu kirim bukti pembayaran lewat WhatsApp.` }), el("a", { class: "btn", href: wa(b), target: "_blank", rel: "noopener", text: "Kirim bukti via WhatsApp" })])]));
  box.replaceChildren(...k); box.hidden = false;
}

$("form").onsubmit = async (e) => {
  e.preventDefault(); const er = $("error"); er.hidden = true; $("submit").disabled = true;
  const body = { paketId: $("pilih").value, tanggal: $("tanggal").value, jam: st.jam, nama: $("nama").value, telepon: $("telepon").value, email: $("email").value, jumlahOrang: $("orang").value, lokasi: $("lokasi").value, catatan: $("catatan").value };
  try {
    const d = Store.buat(body);
    receipt($("receipt"), d, "Pesanan diterima. Simpan kode ini."); e.target.reset(); $("slots").replaceChildren(); st = { jam: "", selesai: "" }; summary();
    $("receipt").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (x) { er.textContent = x.message; er.hidden = false; loadSlots(); } finally { $("submit").disabled = false; }
};
$("lookup").onsubmit = async (e) => {
  e.preventDefault(); $("l-error").hidden = true; $("l-result").hidden = true;
  const d = Store.cari($("l-kode").value, $("l-telp").value);
  d ? receipt($("l-result"), d, "Detail pesanan") : (($("l-error").textContent = "Pesanan tidak ditemukan. Periksa kode dan nomor WhatsApp."), ($("l-error").hidden = false));
};

((c) => {
  CFG = c; tabs("Semua");
  const s = $("pilih"); s.append(el("option", { value: "", text: "Pilih paket" }));
  [...new Set(c.paket.map((p) => p.layanan))].forEach((l) => s.append(el("optgroup", { label: l }, c.paket.filter((p) => p.layanan === l).map((p) => el("option", { value: p.id, text: `${p.nama} · ${p.durasi} jam · maks. ${p.maksOrang} orang · ${rp(p.harga)}` })))));
  s.onchange = onPaket; $("tanggal").onchange = loadSlots;
  const d = new Date(); d.setDate(d.getDate() + 1); $("tanggal").min = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
})(NAWN);

// Efek muncul perlahan saat scroll
(() => {
  const els = document.querySelectorAll(".sec, footer");
  els.forEach((e) => e.classList.add("rv"));
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.1 });
  els.forEach((e) => io.observe(e));
})();
