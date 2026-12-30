// ---------- Marketing ----------
const MK_TPL = [
  "Hello {Name}! We missed you. Visit " + SHOP.name + " today and get a special offer.",
  "Hello {Name}! Weekend special is ready at " + SHOP.name + ". Do visit us!",
  "Hello {Name}! Enjoy a discount on your next order at " + SHOP.name + "."
];
let mkList = [], mkSeq = 0, mkFile = null;
const mkPicked = new Set(), mkSent = new Set();
function mkClear(){
  mkSeq++; mkList = []; mkPicked.clear(); mkSent.clear(); mkFile = null;
  $("mk-list").replaceChildren(); $("mk-file").value = ""; $("mk-banner").hidden = $("mk-share").hidden = true;
}
function mkDays(n){
  $("mk-to").value = today();
  $("mk-from").value = new Date(Date.parse(today()) - (n - 1)*86400000).toISOString().slice(0,10);
}
async function mkLoad(){
  if (!$("mk-from").value) mkDays(30);
  const from = $("mk-from").value, to = $("mk-to").value, n = ++mkSeq;
  mkList = []; mkPicked.clear(); mkSent.clear(); mkDraw();
  if (!from || !to || from > to) return say("From date must be before To date.", true);
  $("mk-list").replaceChildren(el("p", "⏳ Loading customers…"));
  const r = await call("list", {from, to});
  if (n !== mkSeq) return;
  if (!r.ok) return $("mk-list").replaceChildren(el("p", "Customers did not load."));
  const map = new Map();
  r.orders.filter(sold).forEach(o => {
    const m = String(o.mobile || "").replace(/\D/g, "").slice(-10);
    if (m.length !== 10) return;
    const day = o.date.split("-").reverse().join("-");
    const c = map.get(m) || {mobile:m, name:o.name, spend:0, last:""};
    c.spend += Number(o.total) || 0;
    if (day >= c.last) { c.last = day; c.name = o.name; }
    map.set(m, c);
  });
  mkList = [...map.values()].sort((a, b) => b.spend - a.spend);
  mkDraw();
}
function mkShown(){
  const q = $("mk-find").value.trim().toLowerCase();
  return mkList.filter(c => String(c.name || "").toLowerCase().includes(q) || c.mobile.includes(q));
}
function mkDraw(){
  const list = mkShown();
  $("mk-list").replaceChildren(...list.map(c => {
    const box = el("label", undefined, "mk-cust"), tick = el("input"), who = el("div");
    tick.type = "checkbox"; tick.checked = mkPicked.has(c.mobile);
    tick.onchange = () => { tick.checked ? mkPicked.add(c.mobile) : mkPicked.delete(c.mobile); mkDraw(); };
    const ago = Math.round((Date.parse(today()) - Date.parse(c.last)) / 86400000);
    who.append(el("b", (mkSent.has(c.mobile) ? "✓ " : "") + c.name), el("small", c.mobile), el("small", ago <= 0 ? "Visited today" : ago + " days ago"));
    // points: har ₹100 par 1
    box.append(tick, who, el("b", "₹" + c.spend, "amt"), el("span", "🎁 " + Math.floor(c.spend / 100)));
    return box;
  }));
  if (!list.length) $("mk-list").append(el("p", "No customers with a mobile number."));
  $("mk-all").checked = !!list.length && list.every(c => mkPicked.has(c.mobile));
  $("mk-count").textContent = mkPicked.size + " selected";
  const left = [...mkPicked].filter(m => !mkSent.has(m)).length;
  $("mk-send").textContent = "▶ Send on WhatsApp" + (mkPicked.size ? " (" + left + " left)" : "");
}
const mkMessage = name => $("mk-text").value.replace(/\{name\}/gi, () => name);
// WhatsApp ek baar mein ek hi chat kholta hai, isliye har tap par agla customer
$("mk-send").onclick = () => {
  if (!$("mk-text").value.trim()) return say("Write a message first.", true);
  const c = mkList.find(x => mkPicked.has(x.mobile) && !mkSent.has(x.mobile));
  if (!c) return say(mkPicked.size ? "All selected customers are done." : "Select customers first.", true);
  window.open("https://wa.me/91" + c.mobile + "?text=" + encodeURIComponent(mkMessage(c.name)), "_blank", "noopener");
  mkSent.add(c.mobile); mkDraw();
};
$("mk-file").onchange = () => {
  mkFile = $("mk-file").files[0] || null;
  $("mk-banner").hidden = $("mk-share").hidden = !mkFile;
  if (mkFile) $("mk-banner").src = URL.createObjectURL(mkFile);
};
$("mk-share").onclick = async () => {
  if (!navigator.canShare || !navigator.canShare({files:[mkFile]})) return say("This browser cannot share images.", true);
  try { await navigator.share({files:[mkFile], text:mkMessage("Customer")}); } catch(e) {}
};
$("mk-all").onchange = () => { mkShown().forEach(c => $("mk-all").checked ? mkPicked.add(c.mobile) : mkPicked.delete(c.mobile)); mkDraw(); };
document.querySelectorAll("[data-tpl]").forEach(b => b.onclick = () => $("mk-text").value = MK_TPL[b.dataset.tpl]);
$("mk-text").value = MK_TPL[0];
$("mk-find").oninput = mkDraw;
$("mk-from").onchange = $("mk-to").onchange = mkLoad;
$("mk-30").onclick = () => { mkDays(30); mkLoad(); };
document.querySelector('#nav [data-view="marketing"]').addEventListener("click", mkLoad);

// ---------- QR standee ----------
let qrLib;
function qrLoad(){
  return qrLib || (qrLib = new Promise((ok, fail) => {
    const s = el("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";
    s.onload = ok;
    s.onerror = () => { qrLib = null; s.remove(); fail(); };
    document.head.append(s);
  }));
}
let qrReady = false;
const qrKey = () => "sdQr-" + $("qr-type").value;
function qrUrl(){
  const link = $("qr-link").value.trim();
  if (!/^https:\/\/\S+$/.test(link)) return "";
  return $("qr-type").value === "table" ? link.replace("{table}", $("qr-table").value) : link;
}
async function qrDraw(){
  const table = $("qr-type").value === "table";
  $("qr-tbox").hidden = !table;
  $("qr-hint").textContent = qrUrl();
  qrReady = false;
  try { await qrLoad(); } catch(e) { return say("QR did not load. Check your internet.", true); }
  const c = $("qr-canvas"), x = c.getContext("2d"), W = c.width;
  const text = (t, y, size, color) => { x.fillStyle = color; x.font = "bold " + size + "px sans-serif"; x.textAlign = "center"; x.fillText(t, W/2, y, W - 100); };
  x.fillStyle = "#181818"; x.fillRect(0, 0, W, c.height);
  text(SHOP.name, 160, 70, "#fff");
  text($("qr-top").value, 300, 52, "#ffbe0b");
  text($("qr-type").value === "table" ? "TABLE " + $("qr-table").value : $("qr-type").value === "all" ? "ORDER HERE" : "HOME DELIVERY", 420, 76, "#f2c27a");
  x.fillStyle = "#fff"; x.fillRect(165, 500, 750, 750);
  const url = qrUrl(), missing = table && !$("qr-link").value.includes("{table}");
  if (url && !missing) {
    const q = qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(), size = Math.floor(670 / n), start = Math.round((W - size*n) / 2), top = 500 + Math.round((750 - size*n) / 2);
    x.fillStyle = "#9f1218";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(start + k*size, top + r*size, size, size);
    qrReady = true;
  } else text(url && missing ? "Link mein {table} likhein" : "Order page link likhein", 890, 44, "#667085");
  text($("qr-bottom").value, 1370, 46, "#fff");
  x.fillStyle = "#ffbe0b"; x.fillRect(W/2 - 120, 1440, 240, 8);
  text(SHOP.address, 1520, 34, "#aaa");
}
function qrSaved(){
  $("qr-link").value = (CFG.siteLink || "https://kingrg6790.github.io/SHARMA-DAIRY-MENU-/") + ($("qr-type").value === "table" ? "?table={table}" : "");
}
$("qr-table").replaceChildren(...Array.from({length:20}, (_, i) => el("option", String(i + 1))));
$("qr-type").onchange = () => { qrSaved(); qrDraw(); };
$("qr-link").oninput = () => { try { localStorage.setItem(qrKey(), $("qr-link").value.trim()); } catch(e) {} qrDraw(); };
$("qr-top").oninput = $("qr-bottom").oninput = $("qr-table").onchange = qrDraw;
async function qrAll(){
  if ($("qr-type").value !== "table") { $("qr-type").value = "table"; qrSaved(); }
  const sheet = [];
  for (let n = 1; n <= 20; n++) {
    $("qr-table").value = String(n);
    await qrDraw();
    if (!qrReady) return;
    const img = el("img", undefined, "qr-sheet");
    img.src = $("qr-canvas").toDataURL("image/png");
    sheet.push(img);
  }
  $("print").replaceChildren(...sheet);
  await Promise.all(sheet.map(i => i.decode()));
  window.print();
}
$("qr-all").onclick = qrAll;
$("qr-get").onclick = () => {
  if (!qrReady) return say("Enter the order page link first.", true);
  const name = $("qr-type").value === "table" ? "QR-Table-" + $("qr-table").value + ".png" : "QR-" + $("qr-type").value + ".png";
  $("qr-canvas").toBlob(async blob => {
    const file = new File([blob], name, {type:"image/png"});
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      try { await navigator.share({files:[file], title:name}); } catch(e) {}
      return;
    }
    const a = el("a"); a.href = URL.createObjectURL(file); a.download = name; a.click();
  });
};
document.querySelector('#nav [data-view="qr"]').addEventListener("click", () => { if (!$("qr-link").value) qrSaved(); qrDraw(); });
