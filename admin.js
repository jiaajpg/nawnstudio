const $ = (i) => document.getElementById(i), rp = (n) => "Rp " + n.toLocaleString("id-ID");
const el = (t, p = {}, k = []) => { const n = document.createElement(t); for (const [a, v] of Object.entries(p)) a === "text" ? (n.textContent = v) : n.setAttribute(a, v); n.append(...k); return n; };
let rows = [], list = [];
function load() {
  if (!Store.isAdmin()) { $("login").hidden = false; $("app").hidden = true; return; }
  rows = Store.semua(); list = NAWN.statusList; $("login").hidden = true; $("app").hidden = false;
  if (!$("fs").options.length) $("fs").replaceChildren(el("option", { value: "", text: "Semua status" }), ...list.map((s) => el("option", { value: s, text: s })));
  draw();
}
function draw() {
  const s = $("fs").value, t = $("ft").value, q = $("fq").value.toLowerCase();
  const f = rows.filter((b) => (!s || b.status === s) && (!t || b.tanggal === t) && (!q || (b.nama + b.kode).toLowerCase().includes(q)));
  const omzet = rows.filter((b) => ["Terkonfirmasi", "Selesai"].includes(b.status)).reduce((a, b) => a + b.harga, 0);
  $("stats").replaceChildren(...[["Total pesanan", rows.length], ["Menunggu DP", rows.filter((b) => b.status === "Menunggu DP").length], ["Nilai terkonfirmasi", rp(omzet)]].map(([k, v]) => el("div", { class: "stat" }, [el("strong", { text: String(v) }), el("span", { text: k })])));
  $("tb").replaceChildren(...f.map((b) => {
    const sel = el("select", { "aria-label": "Status " + b.kode }, list.map((x) => el("option", { value: x, text: x }))); sel.value = b.status;
    sel.onchange = () => { Store.ubahStatus(b.kode, sel.value); b.status = sel.value; draw(); };
    return el("tr", {}, [el("td", { text: b.kode }),
      el("td", {}, [el("strong", { text: b.nama }), el("br"), el("a", { href: "https://wa.me/" + b.telepon, target: "_blank", rel: "noopener", text: "+" + b.telepon }), el("br"), document.createTextNode(`${b.email} · ${b.jumlahOrang} orang`)]),
      el("td", { text: `${b.layanan} – ${b.paket} (${b.durasi} jam)` }), el("td", { text: `${b.tanggal}, ${b.jam}–${b.selesai}` }), el("td", { text: b.lokasi }),
      el("td", { text: `${rp(b.harga)} / ${rp(b.dp)}` }), el("td", {}, [sel])]);
  }));
  if (!f.length) $("tb").append(el("tr", {}, [el("td", { colspan: "7", text: "Belum ada pesanan." })]));
}
$("lf").onsubmit = (e) => { e.preventDefault(); if (Store.login($("pw").value)) { $("pw").value = ""; $("le").hidden = true; load(); } else { $("le").textContent = "Password salah."; $("le").hidden = false; } };
$("out").onclick = () => { Store.logout(); load(); };
$("exp").onclick = () => { const a = el("a", { href: URL.createObjectURL(new Blob([Store.csv()], { type: "text/csv;charset=utf-8" })), download: "rekap-pesanan.csv" }); a.click(); };
["fs", "ft", "fq"].forEach((i) => $(i).addEventListener("input", draw));
load();
