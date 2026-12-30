// Owner panel ka naya design (maroon theme + Home + More). Staff panel waisa hi rehta hai.
(() => {
const M = "var(--own)";
const pref = (k, d) => { try { return localStorage.getItem(k) || d; } catch(e) { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, v); } catch(e) {} };
const paint = (who, color) => document.documentElement.style.setProperty("--" + who, color);
const saved = typeof CFG === "object" ? CFG : {};
paint("own", saved.ownerColor || "#5c0a10"); paint("staff", saved.staffColor || "#b90000");
const css = `
#login{background:linear-gradient(180deg,#0000 0,#0000 100%),${M};align-content:end;padding:0}
#form{max-width:460px;width:100%;margin:110px 0 0;border:0;border-radius:36px 36px 0 0;background:#fffaf5;padding-bottom:40px}
#form #go{background:${M}}#form .roles button[aria-pressed=true]{background:${M}}#form h2{color:${M}}
body.own{background:#f7f3f1}
.own header{background:${M};border:0;border-radius:0 0 22px 22px}
.own #shead h1{font-family:cursive;color:#ffc94d;font-size:22px}
.own #nav{display:grid;grid-template-columns:repeat(6,1fr);background:#fff;border-radius:18px 18px 0 0}
.own #nav button[data-view]{display:none}
.own #nav button[data-go]{display:flex;border:0;border-radius:14px;margin:4px 2px;padding:7px 0;font-size:10px;color:#6b5f60}
.own #nav button[data-go].on{background:${M};color:#fff}
.own .tabs button.red,.own .red{background:${M};border-color:${M}}
.own article{border:0!important;border-radius:16px;box-shadow:0 2px 10px #0000000f}
.own .ohead button{background:${M}}.own .ohead button.go{background:#128a32}
.own .boxes div{border:0;background:#fbeeee}.own .boxes b{color:${M}}
.own .acts button{border-radius:10px}
.own #mlist.grid .mcat{background:none;box-shadow:none;overflow:visible;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.own #mlist.grid .mcat h3{grid-column:1/-1;background:none;color:${M};padding:6px 2px 0}
.own #mlist.grid .mrow{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;background:#fff;border:0;border-radius:14px;padding:8px;box-shadow:0 2px 8px #0000000f}
.own #mlist.grid .mrow.isoff{background:#fdecec}
.own #mlist.grid .mrow img{width:100%;height:96px;object-fit:cover;border-radius:10px}
.own #mlist.grid .mright{flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:auto}.own #mlist.grid .mright em{width:100%}
.own #mlist:not(.grid) .mrow img{display:none}
#mview{width:100%;margin-top:8px;font-weight:700}
.staff header,.staff #bar{background:var(--staff)}.staff .tabs button.red{background:var(--staff);border-color:var(--staff)}
.tcolors{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.own #v-more .tcolors button,.tcolors button{display:block;width:40px;height:40px;padding:0;border-radius:50%;border:2px solid #ddd}
.tcolors button.sel{outline:3px solid #111;outline-offset:2px}
.hcard h4{margin:14px 0 8px;font-size:14px}
#themeSave{width:100%;margin-top:12px;background:#128a32;border-color:#128a32;color:#fff}
.own #v-more #themeSave{display:block;text-align:center;background:#128a32;border-radius:10px}
#staff-preview{border:1px solid #ddd;border-radius:14px;overflow:hidden;background:#f3f4f6;font-size:12px}
.pv-head{background:var(--pv);color:#fff;border-bottom:4px solid #ffbe0b;padding:8px 10px}.pv-head b{display:block;font-size:15px}.pv-head small{color:#ffbe0b;font-weight:800}
.pv-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px}.pv-tabs span{background:#fff;border-radius:8px;text-align:center;padding:5px 1px;font-size:10px;font-weight:700}.pv-tabs span.on{background:var(--pv);color:#fff}
.pv-card{margin:0 8px 8px;background:#fff;border-radius:10px;border-left:4px solid #f79009;padding:8px}
.pv-btns{display:flex;gap:6px;margin-top:6px}.pv-btns span{flex:1;text-align:center;padding:6px;border-radius:8px;border:1px solid #fda29b;color:#b42318;font-weight:700}.pv-btns span+span{flex:2;background:#067647;border-color:#067647;color:#fff}
.pv-nav{display:flex;background:var(--pv);color:#fff}.pv-nav span{flex:1;text-align:center;padding:8px 0;font-weight:700}
.htop-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.htop-head h3{margin:0}
#qr-style{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#qr-style label:first-child{grid-column:1/-1}
.own #v-tables #tables .cell{border:0;background:#178a3a}
.own #v-tables #tables .cell.busy{background:#d92d20}.own #v-tables #tables .cell.shut{background:#8a8f99}
.own #v-tables #tables .cell>button:first-child,.own #v-tables #tables .cell>button:first-child small,.own #v-tables #tables .cell>button:first-child small:last-child{color:#fff}
.own #v-tables #tables .freeBtn{background:#fff}
#v-home,#v-more{padding-bottom:20px}
.hello{background:${M};color:#fff;border-radius:18px;padding:16px}.hello b{display:block;font-size:19px}
.hgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.hgrid button{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;border-radius:16px;padding:14px 4px;box-shadow:0 2px 10px #00000012}
.hgrid i{font-style:normal;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;color:#fff}.hgrid strong{font-size:22px}
.hcard{background:#fff;border-radius:16px;padding:12px;margin-top:10px;box-shadow:0 2px 10px #00000012}.hcard h3{margin:0 0 10px;font-size:16px}
.hbars{display:flex;align-items:flex-end;gap:8px;height:130px}.hbars div{flex:1;min-width:0;text-align:center;font-size:10px}
.hbars i{display:block;background:#1570ef;border-radius:5px 5px 0 0;margin:2px 3px}
.htop{display:flex;align-items:center;gap:10px;padding:6px 0}.htop img{width:46px;height:46px;border-radius:10px;object-fit:cover}
.htop span{flex:1;font-weight:700}.htop b{background:#ffc94d;border-radius:8px;padding:3px 8px;font-size:12px}
.own #v-more button{display:flex;justify-content:space-between;width:100%;text-align:left;border:0;border-bottom:1px solid #f0eaea;border-radius:0;padding:15px 14px;background:#fff}
`;
document.head.append(el("style", css));

const main = document.querySelector("#panel main");
const home = el("section"), more = el("section");
home.id = "v-home"; more.id = "v-more"; home.hidden = more.hidden = true;
main.prepend(home, more);

let week = [], weekAt = 0;
const day = n => new Date(Date.parse(today()) - n*86400000).toISOString().slice(0,10);
function photo(category){
  const img = el("img");
  img.alt = ""; img.onerror = () => img.remove();
  img.src = "Images/photo-" + String(category).toLowerCase().trim().replace(/\s+/g, "-") + ".webp";
  return img;
}
const categoryOf = name => (menuList.find(x => name.startsWith(x.name)) || {}).category || "";

async function loadWeek(){
  if (!token || Date.now() - weekAt < 300000) return;
  weekAt = Date.now();
  const sent = token, r = await call("list", {from:day(6), to:today()});
  if (r.ok && sent === token) { week = r.orders; drawHome(); } else weekAt = 0;
}
function drawHome(){
  if (!role) return;
  if (home.contains(document.activeElement) && document.activeElement.tagName === "SELECT") return;
  const hello = el("div", undefined, "hello");
  hello.append(el("span", "Welcome back!"), el("b", "Owner"), el("small", $("net").textContent + " · Today"));
  const grid = el("div", undefined, "hgrid"), count = s => live.filter(o => o.status === s).length;
  [["Total orders", live.filter(o => o.status !== "REJECTED").length, "🛒", "#d92d20", ""],
   ["Total sales", money(live.filter(sold)), "₹", "#178a3a", ""],
   ["Pending", count("PENDING"), "🕒", "#f79009", "PENDING"],
   ["Completed", count("COMPLETED"), "✓", "#067647", "COMPLETED"]].forEach(([text, value, icon, color, t]) => {
    const b = el("button"), i = el("i", icon);
    i.style.background = color;
    b.append(i, el("span", text), el("strong", value));
    b.onclick = () => { if (t) tab = t; go("orders"); };
    grid.append(b);
  });
  // pichhle 7 din: aaj ka hissa live orders se
  const all = week.filter(o => o.date !== dmy(today())).concat(live).filter(sold);
  const sums = Array.from({length:7}, (_, i) => { const d = day(6 - i); return [d, total(all.filter(o => o.date === dmy(d)))]; });
  const max = Math.max(1, ...sums.map(x => x[1]));
  const chart = el("div", undefined, "hcard"), bars = el("div", undefined, "hbars");
  sums.forEach(([d, v]) => {
    const col = el("div"), bar = el("i");
    bar.style.height = Math.round(v / max * 90) + "px";
    col.append(el("span", v ? "₹" + v : ""), bar, el("span", new Date(d).toLocaleDateString("en-IN", {weekday:"short", timeZone:"UTC"})));
    bars.append(col);
  });
  chart.append(el("h3", "Sales overview (7 days)"), bars);
  const items = new Map();
  all.forEach(o => parseItems(o.items).forEach(i => { if (i.qty) items.set(i.name, (items.get(i.name) || 0) + i.qty); }));
  const sum = [...items.values()].reduce((a, b) => a + b, 0), best = el("div", undefined, "hcard");
  const head = el("div", undefined, "htop-head"), many = el("select"), limit = pref("sdTopN", "3");
  many.setAttribute("aria-label", "Kitne items dikhane hain");
  ["3","5","10","15","20","All"].forEach(n => { const o = el("option", n === "All" ? "All" : "Top " + n); o.value = n; many.append(o); });
  many.value = limit;
  many.onchange = () => { keep("sdTopN", many.value); many.blur(); drawHome(); };
  head.append(el("h3", "Top selling items"), many);
  best.append(head);
  [...items].sort((a, b) => b[1] - a[1]).slice(0, limit === "All" ? Infinity : Number(limit)).forEach(([name, qty]) => {
    const line = el("div", undefined, "htop");
    line.append(photo(categoryOf(name)), el("span", name), el("b", Math.round(qty / sum * 100) + "%"));
    best.append(line);
  });
  if (!sum) best.append(el("p", "No sales yet."));
  home.replaceChildren(hello, grid, chart, best);
}

// More: wahi options jo is panel mein maujood hain
const old = v => document.querySelector('#nav [data-view="' + v + '"]') || document.querySelector('[data-view="' + v + '"]');
[["📣 Marketing", "marketing"], ["🔳 QR standee", "qr"], ["📋 Audit log", "audit"], ["🖨️ PDF / Print", "prn"], ["📗 Excel", "csv"], ["⚙️ Settings & backup", "settings"], ["🚪 Logout", "out"]].forEach(([text, v]) => {
  const direct = ["out", "prn", "csv"].includes(v);
  if (!direct && !old(v)) return;
  const b = el("button");
  b.append(el("span", text), el("span", "›"));
  b.onclick = () => direct ? $(v).click() : old(v).click();
  more.append(b);
});

function go(v){
  if (v === "home" || v === "more") { tableSel = ""; open_(v); }
  else old(v).click();
  scrollTo(0, 0);
}
[["home","🏠","Home"], ["orders","🧾","Orders"], ["tables","🪑","Tables"], ["menu","🍽️","Menu"], ["reports","📊","Reports"], ["more","☰","More"]].forEach(([v, icon, text]) => {
  const b = el("button");
  b.type = "button"; b.dataset.go = v;
  b.append(el("span", icon), el("span", text));
  b.onclick = () => go(v);
  $("nav").append(b);
});

const baseOpen = open_, baseShow = show, baseMenu = drawMenu;
open_ = v => {
  home.hidden = v !== "home"; more.hidden = v !== "more";
  baseOpen(v);
  if (role !== "owner") return;
  if (v === "home" || v === "more") $("tools").hidden = true;
  if (v === "home" || v === "more") $("totals").hidden = true;
  const tabName = ["marketing","qr","audit","settings"].includes(v) ? "more" : v;
  document.querySelectorAll("#nav [data-go]").forEach(b => b.className = b.dataset.go === tabName ? "on" : "");
  if (v === "home") { drawHome(); loadWeek(); }
};
show = () => { baseShow(); if (role === "owner" && view === "home") drawHome(); };
drawMenu = () => {
  baseMenu();
  if (role !== "owner") return;
  document.querySelectorAll("#mlist .mcat").forEach(box => {
    const cat = box.querySelector("h3").textContent;
    box.querySelectorAll(".mrow").forEach(r => r.prepend(photo(cat)));
  });
};
$("mfind").oninput = drawMenu;
// Menu: grid (photo) ya list (pehle jaisa)
const mview = el("button");
mview.type = "button"; mview.id = "mview";
const setMenuView = v => {
  $("mlist").classList.toggle("grid", v === "grid");
  mview.textContent = v === "grid" ? "☰ List view (pehle jaisa)" : "▦ Photo grid view";
  keep("sdMenuView", v);
};
mview.onclick = () => setMenuView($("mlist").classList.contains("grid") ? "list" : "grid");
$("mcount").before(mview);
setMenuView(pref("sdMenuView", "grid"));
const baseStyle = el("style", "#mview{display:none}.own #mview{display:block}");
document.head.append(baseStyle);

// Panel ka colour: sirf Owner badalta hai, dono panel ke liye. Sirf gehre colour, taaki safed text padha ja sake.
const SHADES = [["#5c0a10","Maroon"],["#b90000","Red"],["#0b4a8f","Blue"],["#14532d","Green"],["#4c1d95","Purple"],["#9a3412","Orange"],["#115e59","Teal"],["#1f2937","Black"]];
const chosen = {own:saved.ownerColor || "#5c0a10", staff:saved.staffColor || "#b90000"};
const preview = el("div");
preview.id = "staff-preview";
function drawPreview(){
  const part = (cls, ...kids) => { const x = el("div", undefined, cls); x.append(...kids); return x; };
  const head = part("pv-head", el("b", "Sharma Dairy"), el("small", "Staff Panel"));
  const tabs = part("pv-tabs", ...["Pending 1","Processing 0","Completed 0","Rejected 0"].map((t, i) => el("span", t, i ? "" : "on")));
  const card = part("pv-card", el("b", "Table 5"), el("div", "Veg Burger × 2"), part("pv-btns", el("span", "Reject"), el("span", "Accept order")));
  const nav = part("pv-nav", el("span", "🛍️ Orders"), el("span", "🍲 Menu"), el("span", "👤 Profile"));
  preview.style.setProperty("--pv", chosen.staff);
  preview.replaceChildren(head, tabs, card, nav);
}
const box = el("div", undefined, "hcard");
function picker(who, title){
  const row = el("div", undefined, "tcolors");
  row.dataset.who = who;
  SHADES.forEach(([c, name]) => {
    const b = el("button");
    b.type = "button"; b.style.background = c; b.setAttribute("aria-label", title + " " + name);
    b.className = c === chosen[who] ? "sel" : "";
    b.onclick = () => {
      chosen[who] = c;
      row.querySelectorAll("button").forEach(x => x.className = x === b ? "sel" : "");
      who === "own" ? paint("own", c) : drawPreview();
    };
    row.append(b);
  });
  box.append(el("h4", title), row);
}
box.append(el("h3", "🎨 Panel colours"));
picker("own", "Owner panel");
picker("staff", "Staff panel");
const saveBtn = el("button", "Save dono panel ke liye");
saveBtn.type = "button"; saveBtn.id = "themeSave";
saveBtn.onclick = async () => {
  saveBtn.disabled = true;
  try {
    const r = await (await fetch(SD_URL, {method:"POST", body:JSON.stringify({sd:"theme", token, own:chosen.own, staff:chosen.staff})})).json();
    if (!r.ok || !r.theme) throw new Error(r.error || "Code.gs setup check karein");
    CFG.ownerColor = chosen.own; CFG.staffColor = chosen.staff;
    keep("sdCfg", JSON.stringify(CFG));
    paint("staff", chosen.staff);
    say("Colour save ho gaya");
  } catch(e) { say("Save nahi hua. " + e.message, true); }
  saveBtn.disabled = false;
};
box.append(el("h4", "Staff panel aisa dikhega"), preview, saveBtn);
drawPreview();
more.append(box);

// QR standee ke theme aur colour
if (typeof qrDraw === "function") {
  const THEMES = {
    "Dark (default)":{bg:"#181818", head:"#ffbe0b", big:"#f2c27a", text:"#ffffff", qr:"#9f1218"},
    "Red":{bg:"#9f1218", head:"#ffd666", big:"#ffffff", text:"#ffffff", qr:"#5c0a10"},
    "White":{bg:"#ffffff", head:"#9f1218", big:"#111111", text:"#222222", qr:"#111111"},
    "Blue":{bg:"#0b4a8f", head:"#ffd666", big:"#ffffff", text:"#ffffff", qr:"#0b3766"},
    "Green":{bg:"#14532d", head:"#fde68a", big:"#ffffff", text:"#ffffff", qr:"#14532d"}
  };
  // sirf gehre colour: safed box par har phone se scan hote hain
  const QR_SAFE = {"#000000":"Black", "#111111":"Charcoal", "#5c0a10":"Maroon", "#9f1218":"Red", "#0b3766":"Navy", "#14532d":"Green", "#4c1d95":"Purple"};
  let colors = {...THEMES["Dark (default)"]};
  try { Object.assign(colors, JSON.parse(pref("sdQrColors", "{}"))); } catch(e) {}
  if (!QR_SAFE[colors.qr]) colors.qr = "#000000";
  const panel = el("div"), theme = el("select"), inputs = {};
  panel.id = "qr-style";
  const field = (text, input) => { const l = el("label", text); l.append(input); panel.append(l); };
  theme.append(el("option", "Custom"), ...Object.keys(THEMES).map(n => el("option", n)));
  field("Theme", theme);
  [["bg","Background"],["head","Heading"],["big","Table number"],["text","Baaki text"]].forEach(([k, text]) => {
    const i = el("input"); i.type = "color"; i.value = colors[k]; inputs[k] = i; field(text, i);
    i.oninput = () => { colors[k] = i.value; theme.value = "Custom"; keep("sdQrColors", JSON.stringify(colors)); qrDraw(); };
  });
  const code = el("select");
  Object.entries(QR_SAFE).forEach(([c, name]) => { const o = el("option", name); o.value = c; code.append(o); });
  code.value = colors.qr; inputs.qr = code; field("QR code colour", code);
  code.onchange = () => { colors.qr = code.value; theme.value = "Custom"; keep("sdQrColors", JSON.stringify(colors)); qrDraw(); };
  theme.onchange = () => {
    if (!THEMES[theme.value]) return;
    colors = {...THEMES[theme.value]};
    Object.keys(inputs).forEach(k => inputs[k].value = colors[k]);
    keep("sdQrColors", JSON.stringify(colors)); qrDraw();
  };
  $("qr-canvas").before(panel);
  qrDraw = async () => {
    const type = $("qr-type").value, table = type === "table";
    $("qr-tbox").hidden = !table;
    $("qr-hint").textContent = qrUrl();
    qrReady = false;
    try { await qrLoad(); } catch(e) { return say("QR did not load. Check your internet.", true); }
    const c = $("qr-canvas"), x = c.getContext("2d"), W = c.width;
    const text = (t, y, size, color) => { x.fillStyle = color; x.font = "bold " + size + "px sans-serif"; x.textAlign = "center"; x.fillText(t, W/2, y, W - 100); };
    x.fillStyle = colors.bg; x.fillRect(0, 0, W, c.height);
    text(SHOP.name, 160, 70, colors.text);
    text($("qr-top").value, 300, 52, colors.head);
    text(table ? "TABLE " + $("qr-table").value : type === "all" ? "ORDER HERE" : "HOME DELIVERY", 420, 76, colors.big);
    x.fillStyle = "#fff"; x.fillRect(165, 500, 750, 750);
    const url = qrUrl(), missing = table && !$("qr-link").value.includes("{table}");
    if (url && !missing) {
      const q = qrcode(0, "M"); q.addData(url); q.make();
      const n = q.getModuleCount(), size = Math.floor(670 / n), start = Math.round((W - size*n) / 2), top = 500 + Math.round((750 - size*n) / 2);
      x.fillStyle = colors.qr;
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(start + k*size, top + r*size, size, size);
      qrReady = true;
    } else text("Order page link nahi mila", 890, 44, "#667085");
    text($("qr-bottom").value, 1370, 46, colors.text);
    x.fillStyle = colors.head; x.fillRect(W/2 - 120, 1440, 240, 8);
    text(SHOP.address, 1520, 34, colors.text);
  };
  $("qr-top").oninput = $("qr-bottom").oninput = $("qr-table").onchange = qrDraw;
}

// login ke baad Home; logout par purana data saaf
new MutationObserver(() => {
  week = []; weekAt = 0; home.replaceChildren(); home.hidden = more.hidden = true;
  if (!$("panel").hidden && role === "owner") { $("panelName").textContent = "Owner Panel"; open_("home"); }
}).observe($("panel"), {attributeFilter:["hidden"]});
})();
