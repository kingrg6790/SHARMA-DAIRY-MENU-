// Owner panel ka naya design (maroon theme + Home + More). Staff panel waisa hi rehta hai.
(() => {
const M = "var(--own)";
const pref = (k, d) => { try { return localStorage.getItem(k) || d; } catch(e) { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, v); } catch(e) {} };
const paint = (who, color) => document.documentElement.style.setProperty("--" + who, color);
const saved = typeof CFG === "object" ? CFG : {};
paint("own", "#115e59"); paint("staff", saved.staffColor || "#b90000");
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
.own.nothome header{display:none}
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
#tview{width:100%;margin:8px 0;font-weight:700;justify-content:center}
.own #v-tables #tables.list{display:flex;flex-direction:column;gap:0;background:#fff;border-radius:16px;box-shadow:0 2px 10px #00000012;overflow:hidden}
.own #v-tables #tables.list .cell{display:flex;align-items:center;gap:6px;width:100%;height:auto;min-height:52px;aspect-ratio:auto;box-sizing:border-box;margin:0;padding:4px 10px;background:#fff;border:0;border-bottom:1px solid #f0eaea;border-left:5px solid #178a3a;border-radius:0;box-shadow:none}
.own #v-tables #tables.list .cell:last-child{border-bottom:0}
.own #v-tables #tables.list .cell.busy{background:#fff;border-left-color:#d92d20}
.own #v-tables #tables.list .cell.shut{background:#fdecec;border-left-color:#8a8f99}
.own #v-tables #tables.list .cell>button:first-child{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:flex-start;gap:0;text-align:left;background:none;border:0;box-shadow:none;padding:0;color:#1f1f1f;font-size:14px;font-weight:700;line-height:1.3}
.own #v-tables #tables.list .cell>button:first-child small,.own #v-tables #tables.list .cell>button:first-child small:last-child{color:#6b5f60;font-size:11px}
.own #v-tables #tables.list .cell>button:not(:first-child){position:static;flex:none;width:auto;min-height:0;margin:0;padding:6px 12px;border-radius:8px;font-size:12px}
.own #v-tables #tables.list .cell .freeBtn{background:${M};color:#fff;border:0;min-width:64px}
.own #v-tables #tables.list .cell.free .freeBtn{background:#128a32}
.own #v-tables #tables.list .cell.shut .freeBtn{background:#8a8f99}
.own #v-tables #tables.list .cell.picked{background:#eff6ff;box-shadow:inset 0 0 0 2px #175cd3}
.own #v-tables #tables.list .cell[hidden]{display:none}
#v-home,#v-more{padding-bottom:20px}
#v-home .hello{display:block;width:100%;text-align:left;border:0}
#v-home .hello b{font-size:30px}#v-home .hello span,#v-home .hello small{display:block}
#v-home .hgrid button{align-items:flex-start;padding:10px 12px;border-radius:0;background:#fff}
#v-home .hbars i{background:#9fd0c9}#v-home .hbars div:last-child i{background:${M}}
.hitem{margin-top:10px}.hitem>div:first-child{display:flex;justify-content:space-between;gap:8px}
.hitem>div:last-child{height:6px;background:#eee;border-radius:3px}.hitem i{display:block;height:6px;background:${M};border-radius:3px}
.hello{background:${M};color:#fff;border-radius:18px;padding:16px}.hello b{display:block;font-size:19px}
.hgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.hgrid button{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;border-radius:16px;padding:14px 4px;box-shadow:0 2px 10px #00000012}
.hgrid i{font-style:normal;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;color:#fff}.hgrid strong{font-size:22px}
.hcard{background:#fff;border-radius:16px;padding:12px;margin-top:10px;box-shadow:0 2px 10px #00000012}.hcard h3{margin:0 0 10px;font-size:16px}
.hbars{display:flex;align-items:flex-end;gap:8px;height:130px}.hbars div{flex:1;min-width:0;text-align:center;font-size:10px}
.hbars i{display:block;background:#1570ef;border-radius:5px 5px 0 0;margin:2px 3px}
.htop{display:flex;align-items:center;gap:10px;padding:6px 0}.htop img{width:46px;height:46px;border-radius:10px;object-fit:cover}
.htop span{flex:1;font-weight:700}.htop b{background:#ffc94d;border-radius:8px;padding:3px 8px;font-size:12px}
.mlinks,.msec{background:#fff;border-radius:16px;box-shadow:0 2px 10px #00000012;margin-top:10px;overflow:hidden}
.own #v-more .mlinks button{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;border:0;border-bottom:1px solid #f0eaea;border-radius:0;padding:15px 16px;background:#fff;font-size:15px}
.own #v-more .mlinks button:last-child{border-bottom:0}
.msec summary{display:flex;justify-content:space-between;align-items:center;padding:16px;font-size:15px;font-weight:700;cursor:pointer;list-style:none}
.msec summary::-webkit-details-marker{display:none}
.msec summary::after{content:"›";font-size:20px;color:#998}.msec[open] summary::after{transform:rotate(90deg)}
.mbody{padding:4px 16px 16px;border-top:1px solid #f0eaea}
.mbody input:not([type=checkbox]),.mbody select{border:1px solid #ddd;border-radius:10px;background:#fff;font-size:15px;margin-top:4px}
.mbody label:has(input[type=checkbox]){display:flex!important;justify-content:space-between;align-items:center;gap:12px}
.mbody input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:${M}}
.own .mbody>button{border:0;border-radius:10px;padding:12px;background:${M};color:#fff;font-weight:700}
.own .mbody>button.alt{background:#fbeeee;color:${M}}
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
  img.src = (window.SDIMG || {})["c:" + category] || "Images/photo-" + String(category).toLowerCase().trim().replace(/\s+/g, "-") + ".webp";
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
  const soldNow = live.filter(sold), count = s => live.filter(o => o.status === s).length;
  const orders = live.filter(o => o.status !== "REJECTED").length;
  const avg = soldNow.length ? Math.round(total(soldNow) / soldNow.length) : 0;
  const open = t => { if (t) tab = t; go("orders"); };
  const hello = el("button", undefined, "hello");
  hello.type = "button"; hello.onclick = () => open("");
  hello.append(el("span", "Aaj ki sales · " + $("net").textContent), el("b", money(soldNow)), el("small", orders + " orders · Average ₹" + avg));
  const grid = el("div", undefined, "hgrid");
  [["Pending", "PENDING", "#f79009"], ["Completed", "COMPLETED", "#178a3a"]].forEach(([text, status, color]) => {
    const b = el("button");
    b.type = "button"; b.style.borderLeft = "4px solid " + color;
    b.append(el("span", text), el("strong", count(status)));
    b.onclick = () => open(status);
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
  chart.append(el("h3", "7 din ki sales"), bars);
  const items = new Map();
  all.forEach(o => parseItems(o.items).forEach(i => { if (i.qty && i.name !== "Packaging charge") items.set(i.name, (items.get(i.name) || 0) + i.qty); }));
  const best = el("div", undefined, "hcard");
  const head = el("div", undefined, "htop-head"), many = el("select"), limit = pref("sdTopN", "3");
  many.setAttribute("aria-label", "Kitne items dikhane hain");
  ["3","5","10","15","20","All"].forEach(n => { const o = el("option", n === "All" ? "All" : "Top " + n); o.value = n; many.append(o); });
  many.value = limit;
  many.onchange = () => { keep("sdTopN", many.value); many.blur(); drawHome(); };
  head.append(el("h3", "Top selling"), many);
  best.append(head);
  const ranked = [...items].sort((a, b) => b[1] - a[1]);
  ranked.slice(0, limit === "All" ? Infinity : Number(limit)).forEach(([name, qty], n) => {
    const line = el("div", undefined, "hitem"), top = el("div"), track = el("div"), fill = el("i");
    top.append(el("span", (n + 1) + ". " + name), el("small", qty + " bike"));
    fill.style.width = Math.round(qty / ranked[0][1] * 100) + "%";
    track.append(fill); line.append(top, track); best.append(line);
  });
  if (!ranked.length) best.append(el("p", "No sales yet."));
  home.replaceChildren(hello, grid, chart, best);
}

// More: wahi options jo is panel mein maujood hain
const old = v => document.querySelector('#nav [data-view="' + v + '"]') || document.querySelector('[data-view="' + v + '"]');
const links = el("div", undefined, "mlinks");
[["📣 Marketing", "marketing"], ["🔳 QR standee", "qr"], ["📋 Audit log", "audit"], ["🖨️ PDF / Print", "prn"], ["📗 Excel", "csv"], ["⚙️ Settings & backup", "settings"], ["🚪 Logout", "out"]].forEach(([text, v]) => {
  const direct = ["out", "prn", "csv"].includes(v);
  if (!direct && !old(v)) return;
  const b = el("button");
  b.append(el("span", text), el("span", "›"));
  b.onclick = () => direct ? $(v).click() : old(v).click();
  links.append(b);
});
more.append(links);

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
    document.body.classList.toggle("nothome", v !== "home");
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
  mview.textContent = v === "grid" ? "☰ List view" : "▦ Photo grid view";
  keep("sdMenuView", v);
};
mview.onclick = () => setMenuView($("mlist").classList.contains("grid") ? "list" : "grid");
$("mcount").before(mview);
setMenuView(pref("sdMenuView", "grid"));
// Tables: grid (pehle jaisa) ya list
const tview = el("button");
tview.type = "button"; tview.id = "tview";
const setTableView = v => {
  $("tables").classList.toggle("list", v === "list");
  tview.textContent = v === "list" ? "▦ Grid view" : "☰ List view";
  keep("sdTableView", v);
};
tview.onclick = () => { setTableView($("tables").classList.contains("list") ? "grid" : "list"); show(); };
$("tables").before(tview);
setTableView(pref("sdTableView", "grid"));
// List view: button par halat (Open / Close), dabane par wahi Turn off / Turn on chalta hai
const baseTables = drawTables;
drawTables = () => {
  baseTables();
  if (role !== "owner" || !$("tables").classList.contains("list")) return;
  [...$("tables").children].forEach((cell, i) => {
    const [info, act] = cell.children;
    if (cell.classList.contains("busy")) { act.textContent = "Free"; return; }
    const shut = cell.classList.contains("shut");
    act.textContent = info.querySelector("small").textContent = shut ? "Close" : "Open";
    act.setAttribute("aria-label", "Table " + (i + 1) + (shut ? " chalu karein" : " band karein"));
  });
};
const baseStyle = el("style", "#mview,#tview{display:none}.own #mview,.own #tview{display:block}");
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

// Dukaan settings: staff panel, time, number
const shop = el("div", undefined, "box"), inp = {};
shop.append(el("h3", "🏪 Business settings"));
[["phone","Call number","tel"], ["whatsapp","WhatsApp number","tel"], ["openTime","Opening time","time"], ["closeTime","Closing time","time"], ["staffOn","Staff panel chalu","checkbox"],
 ["dineOn","Dine in option dikhao","checkbox"], ["dineStop","Dine in: abhi not available","checkbox"], ["dineFrom","Dine in Opening","time"], ["dineTo","Dine in Closeing","time"],
 ["parcelOn","Parcel option dikhao","checkbox"], ["parStop","Parcel: abhi not available","checkbox"], ["parFrom","Parcel shuru","time"], ["parTo","Parcel band","time"],
 ["delStop","Delivery: abhi not available","checkbox"], ["delFrom","Delivery shuru","time"], ["delTo","Delivery band","time"],
 ["maxOrders","One mobile maximum order limit (Blank = No limit)","number"], ["rangeKm","Delivery range km (Blank = No limit)","number"], ["lat","Dukaan latitude","text"], ["lng","Dukaan longitude","text"]].forEach(([k, text, type]) => {
  const l = el("label", text + " "), i = el("input");
  i.type = type; inp[k] = i;
  l.style.cssText = "display:block;margin:10px 0";
  if (type !== "checkbox") i.style.cssText = "display:block;width:100%;box-sizing:border-box;padding:10px";
  l.append(i); shop.append(l);
});
const shopSave = el("button", "Save");
shopSave.type = "button"; shopSave.disabled = true;
shopSave.style.cssText = "width:100%;padding:12px;justify-content:center;background:#128a32;color:#fff";
shop.append(el("p", "Dono time Blank = 24 ghante khula"), shopSave);
more.append(shop);
async function shopCall(set){
  shopSave.disabled = true;
  try {
    const r = await (await fetch(SD_URL, {method:"POST", body:JSON.stringify({sd:"shop", token, set})})).json();
    if (!r.ok || !r.cfg) throw new Error(r.error || "Settings.gs deploy check karein");
        Object.keys(inp).forEach(k => {
      if (inp[k].type === "checkbox") inp[k].checked = k === "staffOn" ? r.staffOn : k.endsWith("On") ? r.cfg[k] !== false : !!r.cfg[k];
      else inp[k].value = r.cfg[k] || "";
    });
    if (set) say("Settings save ho gayi");
    shopSave.disabled = false;
  } catch(e) { say((set ? "Save" : "Load") + " nahi hua. " + e.message, true); shopSave.disabled = !set; }
}
shopSave.onclick = () => shopCall(Object.fromEntries(Object.entries(inp).map(([k, i]) => [k, i.type === "checkbox" ? i.checked : i.value])));
const here = el("button", "📍 Yahi dukaan hai (location lein)");
 here.className = "alt"; here.style.cssText = "width:100%;padding:12px;justify-content:center;margin-bottom:8px";
here.onclick = () => navigator.geolocation.getCurrentPosition(
  p => { inp.lat.value = p.coords.latitude.toFixed(6); inp.lng.value = p.coords.longitude.toFixed(6); say("Location mil gayi, ab Save dabayein"); },
  () => say("Location nahi mili. Permission Allow karein.", true), {enableHighAccuracy:true});
shop.insertBefore(here, shopSave);
new MutationObserver(() => { if (!more.hidden && role === "owner") shopCall(); }).observe(more, {attributeFilter:["hidden"]});

// Customer history aur staff record
const api2 = async body => (await fetch(SD_URL, {method:"POST", body:JSON.stringify({...body, token})})).json();
const wide = "display:block;width:100%;box-sizing:border-box;padding:10px;margin:8px 0;justify-content:center";
const field = (box, type, hint) => { const i = el(type); i.style.cssText = wide; if (hint) i.placeholder = hint; box.append(i); return i; };

const hist = el("div", undefined, "box"); hist.append(el("h3", "🔎 Customer history"));
const hq = field(hist, "input", "Customer ka naam ya 10 digit mobile"), hd = field(hist, "select"), hb = field(hist, "button"), out = el("div");
[[7,"Pichhla 1 hafta"],[30,"1 mahina"],[90,"3 mahine"],[180,"6 mahine"],[365,"1 saal"]].forEach(([v, t]) => { const o = el("option", t); o.value = v; hd.append(o); });
hb.textContent = "Check karein"; hb.type = "button"; hist.append(out); more.append(hist);
hb.onclick = async () => {
  hb.disabled = true; out.replaceChildren(el("p", "Dhoondh rahe hain…"));
  try {
    const r = await api2({sd:"history", q:hq.value, days:hd.value});
    if (!r.ok || !r.orders) throw new Error(r.error || "Settings.gs deploy check karein");
    out.replaceChildren(el("h4", r.count + " orders | Total ₹" + r.total), ...r.orders.map(o => {
      const p = el("p", [o.date + " | " + o.no + " | ₹" + o.total, o.name + (o.mobile ? " (" + o.mobile + ")" : ""), o.items].join("\n"));
      p.style.cssText = "white-space:pre-line;border-top:1px solid #ddd;padding-top:8px"; return p; }));
  } catch(e) { out.replaceChildren(el("p", e.message)); }
  hb.disabled = false;
};

const vis = el("div", undefined, "box"), vlist = el("div"), vbtn = el("button", "Customer list dekhein");
vis.append(el("h3", "🧑‍🤝‍🧑 Customer visits"), vbtn, vlist); vbtn.type = "button"; vbtn.style.cssText = wide; more.append(vis);
// Customer list: total, search, table, Call aur WhatsApp
document.head.append(el("style", `
.cv-sum{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.cv-sum div{background:#f4f4f5;border-radius:8px;padding:8px 12px;color:#667085;font-size:13px}.cv-sum b{display:block;font-size:20px;color:#1a1d23}
.cv-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:13px;margin-top:8px}
.cv-table th{background:var(--own);color:#fff;padding:8px 4px;text-align:left}
.cv-table td{border-bottom:1px solid #eee;padding:8px 4px;overflow-wrap:anywhere}
.cv-table td small{display:block;color:#667085;font-size:11px}
.cv-table th:nth-child(1){width:30px}.cv-table th:nth-child(3){width:44px}.cv-table th:nth-child(4){width:80px}
.cv-table tr>:nth-child(3),.cv-table tr>:nth-child(4){text-align:center}
.cv-table a{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:0 3px;border-radius:50%;text-decoration:none;background:#175cd3}
.cv-table a.wa{background:#128a32}
`));
vbtn.onclick = async () => {
  vbtn.disabled = true; vlist.replaceChildren(el("p", "Load ho raha hai…"));
  try {
    const r = await api2({sd:"visitors"});
    if (!r.ok || !r.list) throw new Error(r.error || "Settings.gs deploy check karein");
    const all = [...r.list].sort((a, b) => b.count - a.count);
    const sum = el("div", undefined, "cv-sum");
    [["Customers", all.length], ["Total visits", all.reduce((n, c) => n + Number(c.count || 0), 0)]].forEach(([text, value]) => {
      const x = el("div", text); x.append(el("b", value)); sum.append(x);
    });
    const find = el("input"), table = el("table", undefined, "cv-table"), top = el("thead"), head = el("tr"), rows = el("tbody");
    find.type = "search"; find.placeholder = "Naam ya mobile se dhundhein"; find.setAttribute("aria-label", find.placeholder); find.style.cssText = wide;
    head.append(...["#", "Customer", "Visits", "Contact"].map(t => el("th", t))); top.append(head); table.append(top, rows);
    const link = (href, icon, label, cls) => {
      const x = el("a", icon, cls); x.href = href; x.setAttribute("aria-label", label);
      if (cls) { x.target = "_blank"; x.rel = "noopener"; }
      return x;
    };
    const ranked = all.map((c, n) => {
      const row = el("tr"), who = el("td", c.name), contact = el("td"), digits = String(c.mobile || "").replace(/\D/g, "");
      who.append(el("small", c.mobile || "Mobile nahi"));
      if (digits.length >= 10) contact.append(
        link("tel:" + digits, "📞", c.name + " ko call karein"),
        link("https://wa.me/" + (digits.length === 10 ? "91" + digits : digits), "💬", c.name + " ko WhatsApp karein", "wa"));
      else contact.textContent = "–";
      row.append(el("td", n + 1), who, el("td", c.count), contact);
      return {row, key:(c.name + " " + (c.mobile || "")).toLowerCase()};
    });
    rows.append(...ranked.map(x => x.row));
    find.oninput = () => { const q = find.value.trim().toLowerCase(); ranked.forEach(x => x.row.hidden = !x.key.includes(q)); };
    vlist.replaceChildren(sum, find, table);
    if (!all.length) vlist.append(el("p", "Abhi koi customer nahi hai."));
  } catch(e) { vlist.replaceChildren(el("p", e.message)); }
  vbtn.disabled = false;
};

const crew = el("div", undefined, "box"); crew.append(el("h3", "👥 Staff record"));
const cl = el("div"); crew.append(cl);
const cn = field(crew, "input", "Staff Name"), cm = field(crew, "input", "Mobile number"), cj = field(crew, "input"), ca = field(crew, "button");
cm.type = "tel"; cm.maxLength = 10; cj.type = "date"; cj.title = "Joining date"; crew.insertBefore(el("label", "Joining date"), cj);
ca.type = "button"; ca.textContent = "Add Staff "; ca.disabled = true; more.append(crew);
let team = [];
async function teamCall(set){
  ca.disabled = true;
  try {
    const r = await api2({sd:"team", set});
    if (!r.ok || !r.team) throw new Error(r.error || "Settings.gs deploy check karein");
    team = r.team;
    cl.replaceChildren(...team.map((s, n) => {
      const row = el("p", s.name + " | " + s.mobile + " | " + s.joined.split("-").reverse().join("-") + " "), x = el("button", "Hatayein");
      x.type = "button"; x.onclick = () => { if (confirm(s.name + " ko hatayein?")) teamCall(team.filter((_, i) => i !== n)); };
      row.append(x); return row; }));
    if (set) { cn.value = cm.value = cj.value = ""; say("Staff record save ho gaya"); }
    ca.disabled = false;
  } catch(e) { say(e.message, true); ca.disabled = !set; }
}
ca.onclick = () => teamCall([...team, {name:cn.value, mobile:cm.value, joined:cj.value}]);
new MutationObserver(() => { if (!more.hidden && role === "owner") teamCall(); }).observe(more, {attributeFilter:["hidden"]});

// More ke bade sections: tap karne par khulenge
[shop, hist, vis, crew].forEach(part => {
  const d = el("details", undefined, "msec"), head = part.querySelector("h3");
  d.append(el("summary", head.textContent), part);
  head.remove(); part.className = "mbody";
  more.append(d);
});
// login ke baad Home; logout par purana data saaf
new MutationObserver(() => {
  week = []; weekAt = 0; home.replaceChildren(); home.hidden = more.hidden = true;
  if (!$("panel").hidden && role === "owner") { $("panelName").textContent = "Owner Panel"; open_("home"); }
}).observe($("panel"), {attributeFilter:["hidden"]});
// Orders: ticket design (Owner aur Staff dono). Card dabane par poora order khulta hai.
document.head.append(el("style", `
.own #list,.staff #list{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;align-items:start}
.own #list>p,.staff #list>p{grid-column:1/-1}
.own #list article.tk,.staff #list article.tk{padding:0;background:#fff;color:#1a1d23;border-radius:12px;overflow:hidden}
.own #list button.tk-head,.staff #list button.tk-head{display:block;width:100%;border:0;border-radius:0;padding:6px;text-align:center;color:#fff;background:var(--own)}
.staff #list button.tk-head{background:var(--staff)}
.tk-head b{display:block;font-size:16px}.tk-head small{display:block;font-size:11px;font-weight:400}
.tk-body{padding:8px;font-size:13px;cursor:pointer;overflow-wrap:anywhere}
.tk-body .items{margin:4px 0;padding:0}
.tk-note{background:#fff4d6;border-radius:6px;padding:3px 6px;margin:4px 0}
.tk-sum{display:block;font-size:18px;margin:4px 0}
.own #list button.tk-go,.staff #list button.tk-go{width:100%;justify-content:center;border:0;border-radius:8px;padding:8px;background:#128a32;color:#fff;font-weight:700}
.tk-row{display:flex;gap:6px}
.own #list button.tk-no,.staff #list button.tk-no{flex:none;align-self:center;width:26px;height:26px;min-height:0;justify-content:center;padding:0;border:1px solid #fda29b;border-radius:50%;background:#fff;color:#b42318;font-size:12px}
.own #list article.tkopen,.staff #list article.tkopen{grid-column:1/-1}
.own #list article.tkopen>.boxes{display:none}
`));
// Owner: 2 Card / 4 Card / List. Staff panel pehle jaisa.
let oview = pref("sdOrderView", "4");
if (!["2","4","list"].includes(oview)) oview = "4";
const obar = el("div");
obar.id = "oview"; obar.hidden = true;
[["2","2 Card"], ["4","4 Card"], ["list","List"]].forEach(([v, text]) => {
  const b = el("button", text);
  b.type = "button"; b.dataset.v = v;
  b.onclick = () => { oview = v; keep("sdOrderView", v); show(); };
  obar.append(b);
});
$("list").before(obar);
const drawBar = () => {
  const owner = role === "owner";
  obar.hidden = !(owner && view === "orders");
  $("list").classList.toggle("v2", owner && oview === "2");
  $("list").classList.toggle("vlist", owner && oview === "list");
  obar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === oview));
};
const openBeforeBar = open_, showBeforeBar = show;
open_ = v => { openBeforeBar(v); drawBar(); };
show = () => { showBeforeBar(); drawBar(); };
document.head.append(el("style", `
#oview{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
#oview[hidden]{display:none}
#oview button{justify-content:center;text-align:center;padding:8px 0;border:1px solid #d0d5dd;border-radius:8px;background:#fff;color:#1a1d23;font-weight:700}
#oview button[aria-pressed=true]{background:var(--own);border-color:var(--own);color:#fff}
.own #list{grid-template-columns:repeat(2,minmax(0,1fr))}
.own #list.v2,.own #list.vlist{grid-template-columns:minmax(0,1fr)}
.own #list.v2 .tk-head b,.own #list.v2 .tk-head small{display:inline;font-size:15px;font-weight:700;margin:0 3px}
.own #list.v2 .tk-body{font-size:15px;padding:12px}.own #list.v2 .tk-sum{font-size:22px}
.own #list.v2 button.tk-go{padding:11px}
.own #list.vlist{gap:0}
.own #list.vlist article.tkrow{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:0;border-bottom:1px solid #eee3e3!important;cursor:pointer}
.own #list.vlist button.tk-badge{flex:none;min-width:36px;height:36px;justify-content:center;padding:0 4px;border:0;border-radius:8px;background:var(--own);color:#fff;font-weight:700}
.tk-info{flex:1;min-width:0;line-height:1.35;font-size:13px;overflow-wrap:anywhere}
.tk-info b,.tk-info small{display:block}.tk-info small{font-size:11px;color:#667085}
.own #list.vlist button.tk-go{flex:none;width:auto;padding:7px 10px}
`));
const baseCard = card;
card = o => {
  const full = baseCard(o), owner = role === "owner", k = owner ? group(o) : o.status, id = orderId(o);
  const at = o.since ? short(o, o.since) : o.status === "PENDING" ? o.time : "…";
  const place = o.table === "Parcel" ? "Parcel" : "Table " + o.table;
  const number = "Order No. " + o.no + " · " + at + (o.updated ? " (updated)" : "");
  const toggle = () => { opened.has(id) ? opened.delete(id) : opened.add(id); show(); };
  const head = el("button", undefined, "tk-head");
  head.type = "button"; head.setAttribute("aria-expanded", opened.has(id));
  head.append(el("b", place), el("small", number));
  head.onclick = toggle;
  if (opened.has(id)) { full.classList.add("tk", "tkopen"); full.prepend(head); return full; }
  // aage wala button (Accept / Complete / Paid / Print) aur Pending par chhota reject
  const next = {PENDING:["✓ Accept","status","ACCEPTED"], ACCEPTED:[owner ? "✓ Complete" : "✓ Mark ready","status","COMPLETED"], COMPLETED:owner ? ["₹ Paid","pay","PAID"] : null}[k];
  let go = null, no = null;
  if (next || (owner && k === "PAID")) {
    go = el("button", next ? next[0] : "🖨️ Print", "tk-go");
    go.type = "button"; go.disabled = !!next && busy.has(id);
    go.onclick = e => {
      e.stopPropagation();
      if (!next) return askBill(o);
      if (next[2] !== "PAID" || confirm("Mark Order No. " + o.no + " as Paid?")) save(o, next[1], next[2]);
    };
  }
  if (k === "PENDING") {
    no = el("button", "✕", "tk-no");
    no.type = "button"; no.disabled = busy.has(id); no.setAttribute("aria-label", "Order No. " + o.no + " reject karein");
    no.onclick = e => { e.stopPropagation(); askReject(o); };
  }
  if (owner && oview === "list") {
    const row = el("article", undefined, "tk tkrow " + k), badge = el("button", o.table === "Parcel" ? "Parcel" : "T" + o.table, "tk-badge"), info = el("div", undefined, "tk-info");
    badge.type = "button"; badge.setAttribute("aria-label", place + ", " + number + ", poora order kholein");
    info.append(el("b", o.name), el("small", number));
    if (o.note) info.append(el("small", "Note: " + o.note, "tk-note"));
    row.append(badge, info, el("b", "₹" + o.total), ...[no, go].filter(Boolean));
    row.onclick = toggle; // badge ka click bhi yahin aata hai
    return row;
  }
  const c = el("article", undefined, "tk " + k), body = el("div", undefined, "tk-body");
  body.onclick = toggle;
  body.append(el("b", o.name), itemList(o.items));
  if (o.note) body.append(el("div", "Note: " + o.note, "tk-note"));
  body.append(el("b", "₹" + o.total, "tk-sum"));
  if (no) { const row = el("div", undefined, "tk-row"); row.append(no, go); body.append(row); }
  else if (go) body.append(go);
  c.append(head, body); return c;
};
})();
