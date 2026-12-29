// Owner panel ka naya design (maroon theme + Home + More). Staff panel waisa hi rehta hai.
(() => {
const M = "#5c0a10";
const css = `
#login{background:linear-gradient(180deg,#2a0306,${M} 60%,#2a0306);align-content:end;padding:0}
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
.own .mcat{background:none;box-shadow:none;overflow:visible;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.own .mcat h3{grid-column:1/-1;background:none;color:${M};padding:6px 2px 0}
.own .mrow{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;background:#fff;border:0;border-radius:14px;padding:8px;box-shadow:0 2px 8px #0000000f}
.own .mrow.isoff{background:#fdecec}
.own .mrow img{width:100%;height:96px;object-fit:cover;border-radius:10px}
.own .mright{flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-top:auto}.own .mright em{width:100%}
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
  img.src = "photo-" + String(category).toLowerCase().trim().replace(/\s+/g, "-") + ".webp";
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
  best.append(el("h3", "Top selling items"));
  [...items].sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([name, qty]) => {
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
// login ke baad Home; logout par purana data saaf
new MutationObserver(() => {
  week = []; weekAt = 0; home.replaceChildren(); home.hidden = more.hidden = true;
  if (!$("panel").hidden && role === "owner") { $("panelName").textContent = "Owner Panel"; open_("home"); }
}).observe($("panel"), {attributeFilter:["hidden"]});
})();
