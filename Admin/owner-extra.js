// Owner ke More screen ke naye option: photos, UPI + scanner, payment options, packaging, bill
(() => {
const more = $("v-more");
if (!more) return;
const wide = "display:block;width:100%;box-sizing:border-box;padding:10px;margin:8px 0;justify-content:center";
const api = async body => (await fetch(SD_URL, {method:"POST", body:JSON.stringify({...body, token})})).json();
const card = title => { const b = el("div", undefined, "box"); b.append(el("h3", title)); more.append(b); return b; };
const input = (box, label, type = "text") => {
  const l = el("label", label), i = el("input");
  i.type = type; l.style.cssText = "display:block;margin:8px 0";
  if (type !== "checkbox") i.style.cssText = wide; else i.style.marginLeft = "8px";
  l.append(i); box.append(l); return i;
};
const button = (box, text, fn) => { const b = el("button", text); b.type = "button"; b.style.cssText = wide; b.onclick = fn; box.append(b); return b; };
const saves = [];
const saveButton = (box, text, fn) => { const b = button(box, text, fn); b.disabled = true; saves.push(b); return b; };

// photo chhoti karke data URL banata hai (Sheet ke ek cell mein aa jaye)
const shrink = (file, max) => new Promise((ok, fail) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onerror = () => fail(new Error("Ye photo nahi khuli"));
  img.onload = () => {
    URL.revokeObjectURL(url);
    for (let size = max, q = .85; size >= 120; size = Math.round(size * .85), q = Math.max(.55, q - .07)) {
      const s = Math.min(1, size / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", q);
      if (data.length <= 45000) return ok(data);
    }
    fail(new Error("Photo chhoti nahi ho payi"));
  };
  img.src = url;
});

let images = {}, pays = [];
async function upload(key, file, max){
  try {
    const data = file ? await shrink(file, max) : "";
    const r = await api({sd:"img", key, data});
    if (!r.ok) throw new Error(r.error || "Extra.gs deploy check karein");
    data ? images[key] = data : delete images[key];
    window.SDIMG = images; showImage(); showQr(); say("Photo save ho gayi");
  } catch(e) { say("Save nahi hua. " + e.message, true); }
}
const preview = box => { const i = el("img"); i.alt = ""; i.hidden = true; i.style.cssText = "display:block;max-width:180px;margin:8px auto;border-radius:10px"; box.append(i); return i; };
const setPreview = (i, src) => { i.hidden = !src; if (src) i.src = src; };

// 1) Dish aur category ki photo
const pbox = card("🖼️ Dish aur category photos"), pick = el("select");
pick.style.cssText = wide; pbox.append(pick);
const pimg = preview(pbox), pfile = input(pbox, "Nayi photo chunein", "file");
pfile.accept = "image/*";
button(pbox, "Nayi photo hatayein (purani wapas)", () => pick.value && upload(pick.value));
const showImage = () => {
  const k = pick.value, cat = k.slice(2);
  setPreview(pimg, images[k] || (k.startsWith("c:") ? "Images/photo-" + cat.toLowerCase().trim().replace(/\s+/g, "-") + ".webp" : ""));
};
pick.onchange = showImage;
pfile.onchange = () => { if (pick.value && pfile.files[0]) upload(pick.value, pfile.files[0], 420); pfile.value = ""; };
async function fillDishes(){
  const r = await call("menu");
  if (!r.ok || !r.items) return;
  const old = pick.value, opt = (v, t) => { const o = el("option", t); o.value = v; return o; };
  pick.replaceChildren(...[...new Set(r.items.map(x => x.category))].filter(Boolean).map(c => opt("c:" + c, "Category: " + c)),
    ...r.items.map(x => opt("d:" + x.name, "Dish: " + x.name)));
  if (old) pick.value = old;
  showImage();
}

// 2) UPI ID aur scanner
const ubox = card("📲 UPI ID aur scanner"), upi = input(ubox, "UPI ID (jaise name@bank)");
const qimg = preview(ubox), qfile = input(ubox, "Naya scanner (QR) ki photo, sirf QR wala hissa crop karke", "file");
qfile.accept = "image/*";
const showQr = () => setPreview(qimg, images.qr);
qfile.onchange = () => { if (qfile.files[0]) upload("qr", qfile.files[0], 600); qfile.value = ""; };
button(ubox, "Scanner hatayein", () => upload("qr"));
saveButton(ubox, "UPI ID save karein", () => save({upiId:upi.value}));

// 3) Payment options
const mbox = card("💳 Payment settings"), list = el("div");
mbox.append(list);
function drawPays(){
  list.replaceChildren(...pays.map((p, n) => {
    const b = el("div"); b.style.cssText = "border-top:1px solid #ddd;padding:8px 0";
    const text = (label, k, max) => { const i = input(b, label); i.value = p[k]; i.maxLength = max; i.oninput = () => p[k] = i.value; };
    const tick = (label, k) => { const i = input(b, label, "checkbox"); i.checked = p[k]; i.onchange = () => p[k] = i.checked; };
    text("Naam (customer ko dikhega)", "label", 30);
    text("Chhoti jaankari (optional)", "info", 100);
    tick("Dine in mein chalu", "dine"); tick("Parcel mein chalu", "par"); tick("Home delivery mein chalu", "del");
    tick("Ye UPI payment hai (UPI app khulega)", "upi");
    button(b, "Ye option hatayein", () => { if (confirm((p.label || "Option") + " ko hatayein?")) { pays.splice(n, 1); drawPays(); } });
    return b;
  }));
}
button(mbox, "＋ Naya payment option", () => { pays.push({id:"p" + Date.now().toString(36), label:"", info:"", upi:false, dine:true, par:true, del:true}); drawPays(); });
saveButton(mbox, "Payment settings save karein", () => save({payments:pays}));

// 4) Packaging charge
const kbox = card("📦 Packaging charges");
const pp = input(kbox, "Parcel par ₹ (har order, khaali = 0)", "number"), pd = input(kbox, "Home delivery par ₹ (har order, khaali = 0)", "number");
saveButton(kbox, "Packaging save karein", () => save({packParcel:pp.value, packDel:pd.value}));

// 5) Bill
const bbox = card("🧾 Bill par kya chhapega"), bt = {}, bc = {};
[["billName","Dukaan ka naam"], ["billHead","Upar ki extra line"], ["billAddr","Address"], ["billMob","Mobile"], ["billGst","GSTIN / FSSAI line"], ["billFooter","Neeche ka message"]]
  .forEach(([k, t]) => bt[k] = input(bbox, t + " (khaali = pehle jaisa)"));
[["billAddress","Address chhape"], ["billPhone","Mobile chhape"], ["billDate","Date aur time"], ["billTable","Table / Parcel / Delivery"], ["billCustomer","Customer ka naam"], ["billMobile","Customer ka mobile"], ["billRate","Rate"], ["billNote","Note"]]
  .forEach(([k, t]) => bc[k] = input(bbox, t, "checkbox"));
const billValues = () => ({...Object.fromEntries(Object.entries(bt).map(([k, i]) => [k, i.value.trim()])), ...Object.fromEntries(Object.entries(bc).map(([k, i]) => [k, i.checked]))});
// bina save kiye form ke hisaab se sample
function sample(print){
  const before = {...CFG};
  Object.assign(CFG, billValues());
  const o = {no:"SAMPLE", date:"01-01-2027", time:"07:30 PM", table:"Parcel", name:"Test Customer", mobile:"9999999999", note:"Cash Payment · kam teekha",
    items:"Masala Dosa x 2 = 120\nCold Coffee x 1 = 60\nPackaging charge x 1 = 10", total:190};
  SD.bill();
  if (print) printOne(o);
  else view_.textContent = billLines(o).map(l => l === "-" ? "------------------------" : Array.isArray(l) ? l.join("   ") : l).join("\n");
  CFG = before; // SD.bill ke functions CFG ko baad mein padhte hain
}
const view_ = el("pre"); view_.style.cssText = "white-space:pre-wrap;text-align:center;background:#fff;border:1px dashed #999;padding:8px";
button(bbox, "👁️ Sample screen par dekhein", () => sample(false));
button(bbox, "🖨️ Sample bill print karein", () => sample(true));
bbox.append(view_);
saveButton(bbox, "Bill settings save karein", () => save(billValues()));

function fill(cfg){
  upi.value = cfg.upiId || "hariomrg@ybl";
  pays = (cfg.payments || [{id:"cash",label:"Cash Payment",info:"",upi:false,dine:true,par:true,del:true},{id:"upi",label:"UPI",info:"",upi:true,dine:true,par:true,del:true}]).map(p => ({...p}));
  pp.value = cfg.packParcel || ""; pd.value = cfg.packDel || "";
  Object.entries(bt).forEach(([k, i]) => i.value = cfg[k] || "");
  Object.entries(bc).forEach(([k, i]) => i.checked = cfg[k] !== false);
  drawPays();
}
// set ke saath: sirf wahi hissa save hota hai
async function save(set){
  saves.forEach(b => b.disabled = true);
  try {
    const r = await api({sd:"extra", set});
    if (!r.ok || !r.cfg) throw new Error(r.error || "Extra.gs deploy check karein");
    images = window.SDIMG = r.images || {};
    Object.assign(CFG, r.cfg);
    try { localStorage.setItem("sdCfg", JSON.stringify(CFG)); } catch(e) {}
    if (set) say("Save ho gaya"); else fill(r.cfg);
    showImage(); showQr();
    saves.forEach(b => b.disabled = false);
  } catch(e) { say((set ? "Save" : "Load") + " nahi hua. " + e.message, true); if (set) saves.forEach(b => b.disabled = false); }
}
new MutationObserver(() => { if (!more.hidden && role === "owner") { save(); fillDishes(); } }).observe(more, {attributeFilter:["hidden"]});
})();
