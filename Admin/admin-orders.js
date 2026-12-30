document.getElementById("hlogo").src = document.querySelector("#login .logo").src;
const URL_ = CFG.execUrl || "https://script.google.com/macros/s/AKfycbySTfyrXPXOhBB0ZvSq-2kUCB8PTiBfOx9kkYY3rOoEJu171L0Y8_uAvXPMtGnlH2PX/exec";
// Bill par chhapne wali jaankari: address aur mobile yahan likhein (khaali chhoda to nahi chhapega)
const SHOP = {name:CFG.name || "Shri Sharma Dairy & Fast Food", address:CFG.address || "Sandiya Road, Pipariya", mobile:CFG.whatsapp || "8989900857"};
const $ = id => document.getElementById(id);
const GROUPS = {PENDING:"Pending", ACCEPTED:"Processing", COMPLETED:"Completed", PAID:"Paid", REJECTED:"Rejected"};
const STATUS = {PENDING:"Pending", ACCEPTED:"Processing", COMPLETED:"Completed", REJECTED:"Rejected"};
// Token sirf memory mein: page band ya refresh = dobara login
let token = "", role = "", orders = [], live = [], tab = "PENDING", view = "orders", seen = new Set(), audio, timer, msgTimer;
const busy = new Set();
let seq = 0, firstLoad = false, loading = false;
try { localStorage.removeItem("sdPin"); } catch(e) {}

const today = () => new Date(Date.now() + 330*60000).toISOString().slice(0,10);
const dmy = d => d.split("-").reverse().join("-");
const orderId = o => o.date.replace(/-/g,"") + "-" + o.no;
const sold = o => o.status !== "PENDING" && o.status !== "REJECTED";
const total = list => list.reduce((s,o) => s + (Number(o.total) || 0), 0);
const money = list => "₹" + total(list);
const group = o => role === "owner" && o.status === "COMPLETED" && o.pay === "PAID" ? "PAID" : o.status;

function el(tag, text, cls){
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function row(cells, tag = "td"){ const tr = el("tr"); cells.forEach(c => tr.append(el(tag, c))); return tr; }
function table(id, head, rows){ $(id).replaceChildren(row(head, "th"), ...rows.map(r => row(r))); }
function say(text, bad){
  clearTimeout(msgTimer);
  $("msg").textContent = text; $("msg").className = bad ? "bad" : ""; $("msg").hidden = false;
  msgTimer = setTimeout(() => $("msg").hidden = true, 3500);
}
async function api(action, data = {}){
  const sent = token;
  // latki hui request refresh ko na roke
  const stop = new AbortController(), wait = setTimeout(() => stop.abort(), action === "backup" ? 90000 : 20000);
  let r;
  try { r = await (await fetch(URL_, {method:"POST", body:JSON.stringify({admin:action, token:sent, ...data}), signal:stop.signal})).json(); }
  finally { clearTimeout(wait); }
  if (sent !== token) return {ok:false, stale:true};
  if (r.expired) { leave(r.error); return {ok:false, stale:true}; }
  return r;
}
async function call(action, data){
  $("busy").hidden = false;
  try {
    const r = await api(action, {active:true, ...data});
    if (!r.ok && !r.stale) say(r.error || "Action failed", true);
    return r;
  } catch(e) { say("Internet or server problem. Please try again.", true); return {ok:false}; }
  finally { $("busy").hidden = true; }
}

function setPeriod(){
  const p = $("period").value, t = today(), back = n => new Date(Date.parse(t) - n*86400000).toISOString().slice(0,10);
  $("from").hidden = $("to").hidden = p !== "c";
  if (p === "c") return;
  $("to").value = p === "y" ? back(1) : t;
  $("from").value = p === "y" ? back(1) : p === "m" ? t.slice(0,8) + "01" : p === "yr" ? t.slice(0,5) + "01-01" : back(Number(p));
}
function beep(){
  if (!audio) return;
  audio.resume();
  [0, .3, .6, .9].forEach((at, i) => {
    const o = audio.createOscillator(), t = audio.currentTime + at;
    o.type = "square"; o.frequency.value = i % 2 ? 1320 : 880;
    o.connect(audio.destination); o.start(t); o.stop(t + .22);
  });
}
// Naya order: jab tak Accept/Reject na ho ya alert dabaya na jaye, tab tak bajta rahe
const unseen = new Set(), TITLE = document.title;
let ringer, rings = 0;
function ring(){
  beep();
  // alert bajte waqt har 5 second mein check karo ki doosre phone se Accept/Reject to nahi hua
  if (++rings % 2 === 0) load();
  try { navigator.vibrate && navigator.vibrate([400,150,400,150,400]); } catch(e) {}
  document.title = document.title === TITLE ? "🔔 NEW ORDER!" : TITLE;
}
function stopAlarm(){
  unseen.clear(); clearInterval(ringer); ringer = null;
  try { navigator.vibrate && navigator.vibrate(0); } catch(e) {}
  document.title = TITLE; $("alarm").hidden = true;
}
function syncAlarm(){
  live.forEach(o => { if (o.status !== "PENDING") unseen.delete(orderId(o)); });
  if (!unseen.size) return stopAlarm();
  const newest = live.filter(o => unseen.has(orderId(o))).sort((a, b) => Number(b.no) - Number(a.no))[0];
  if (role === "staff" && newest) {
    const txt = el("span", undefined, "txt"), x = el("span", "✕", "x");
    txt.append(el("b", "New Order Received!" + (unseen.size > 1 ? " (" + unseen.size + ")" : "")), el("br"), "Order No. " + newest.no + " - Table " + newest.table);
    x.onclick = e => { e.stopPropagation(); stopAlarm(); };
    $("alarm").replaceChildren("🔊", txt, el("span", "View", "view"), x);
  } else $("alarm").textContent = "🔔 " + unseen.size + " new order(s)! Tap to view";
  $("alarm").hidden = false;
  if (!ringer) { ring(); ringer = setInterval(ring, 2500); }
}
// naya order hamesha aaj ka hota hai, isliye period wapas Today
function showToday(){ if ($("period").value !== "0") { $("period").value = "0"; $("period").onchange(); } }
$("alarm").onclick = () => { stopAlarm(); tableSel = ""; tab = "PENDING"; showToday(); open_("orders"); };
// Login ke dauran screen band na ho (jahan browser support kare)
let lock;
async function awake(){
  try { if (token && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock.request("screen"); } catch(e) {}
}
document.addEventListener("visibilitychange", awake);
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
// Tareekh badalte hi Owner aur Staff dono ki screen nayi (Sheet ka data delete nahi hota)
let dayNow = "";
function newDay(){
  if (dayNow === today()) return;
  dayNow = today(); seq++; orders = []; live = []; seen = new Set(); firstLoad = true; stopAlarm();
  $("ask").close("no"); $("addDlg").close(); $("editDlg").close(); $("billDlg").close();
  $("period").value = "0"; $("tfind").value = ""; $("find").value = ""; $("fStatus").value = $("fPay").value = ""; $("by").value = "d";
  setPeriod(); open_("orders"); scrollTo(0, 0);
}
let closed = new Set(); // owner ne band ki hui tables
async function setClosed(n, on){
  const r = await call("close", {table:n, on});
  if (!r.ok) return;
  seq++; on ? closed.add(n) : closed.delete(n);
  say("Table " + n + (on ? " is not available" : " is now available")); show(); load();
}
async function load(){
  if (!token) return;
  newDay();
  if (busy.size || loading) return;
  setPeriod();
  const mine = seq; loading = true;
  try {
    const t = today(), from = $("from").value, to = $("to").value, owner = role === "owner";
    const valid = !owner || (!!from && !!to && from <= to);
    const hasToday = !owner || (valid && from <= t && t <= to);
    // ghanti aur Tables hamesha aaj ke orders se: chuni hui dates mein aaj na ho to alag se mangao
    const [r, extra] = await Promise.all([
      valid ? api("list", {from, to, active:true}) : null,
      hasToday ? null : api("list", {from:t, to:t, active:true})
    ]);
    if (mine !== seq) return;
    const bad = [r, extra].find(x => x && !x.ok);
    if (bad) { if (!bad.stale) say(bad.error, true); return; }
    orders = r ? r.orders.map(clean) : [];
    live = !owner ? orders : extra ? extra.orders.map(clean) : orders.filter(o => o.date === dmy(t));
    closed = new Set((extra || r).closed || []); firstLoad = false;
    if (!menuFetched) { menuFetched = true; api("menu", {active:true}).then(m => { if (m.ok) { menuList = m.items; saveMenu(); if (view === "menu") drawMenu(); } }).catch(() => {}); }
    // login par jo order pehle se Pending hain wo bhi bajenge
    live.forEach(o => { if (o.status === "PENDING" && !seen.has(orderId(o) + o.items)) unseen.add(orderId(o)); });
    seen = new Set(live.map(o => orderId(o) + o.items));
    online(true); show(); syncAlarm();
    if (!valid) say("Invalid date range: From date must be before To date.", true);
  } catch(e) { online(false); if (mine === seq) say("Could not load orders. Check your internet.", true); }
  finally { loading = false; if (mine !== seq && token) load(); }
}
async function save(o, field, value, reason){
  const id = orderId(o), old = o[field], sent = token;
  if (busy.has(id)) return;
  const data = {date:o.date, key:o.key, row:o.row, status:o.status, pay:o.pay, field, value, reason};
  busy.add(id); seq++; o[field] = value; delete o.since; if (field === "status") { delete o.reason; if (value === "REJECTED") o.reason = reason; }
  // aage badhte waqt purana time na dikhe, naya server se aayega
  if (value === "ACCEPTED" && data.status === "PENDING") delete o.acceptedAt;
  if (value === "COMPLETED") delete o.completedAt;
  if (value === "PAID") delete o.paidAt;
  clean(o); show();
  const r = await call("set", data);
  busy.delete(id);
  if (sent !== token) return;
  if (!r.ok) { o[field] = old; say("Order No. " + o.no + " was not saved. " + (r.error || "Please try again."), true); }
  seq++; show(); syncAlarm(); load();
}

function found(source = orders){
  const q = $("find").value.trim().toLowerCase();
  const st = view === "reports" ? $("fStatus").value : "", pay = view === "reports" ? $("fPay").value : "";
  return source.filter(o => {
    if (st && o.status !== st) return false;
    if (pay && o.pay !== pay) return false;
    if (!q) return true;
    if (/^\d{1,3}$/.test(q)) return String(o.no) === q;
    return orderId(o).includes(q) || String(o.no) === q || String(o.name || "").toLowerCase().includes(q) || String(o.mobile || "").includes(q) || o.date.includes(q);
  });
}
const BUTTONS = {
  owner:{PENDING:[["Reject","REJECTED"],["Accept","ACCEPTED"]], ACCEPTED:[["Move to Pending","PENDING"],["Complete","COMPLETED"]], COMPLETED:[["Move to Processing","ACCEPTED"],["Paid","PAID","pay"]], PAID:[["Unpaid","UNPAID","pay"]], REJECTED:[["Move to Pending","PENDING"]]},
  staff:{PENDING:[["Reject","REJECTED"],["Accept","ACCEPTED"]], ACCEPTED:[["Move to Pending","PENDING"],["Complete","COMPLETED"]], COMPLETED:[], REJECTED:[["Move to Pending","PENDING"]]}
};
// sirf time; order wale din ke alawa kisi din hua ho to saath mein din bhi
function short(o, t){
  const [d, clock, ap] = t.split(" ");
  return clock.slice(0,5) + " " + ap + (d === o.date ? "" : " (" + d.slice(0,5) + ")");
}
// jo stage wapas le li gayi, uska purana time hata do
function clean(o){
  if (o.status === "PENDING" || o.status === "REJECTED") delete o.acceptedAt;
  if (o.status !== "COMPLETED") delete o.completedAt;
  if (o.pay !== "PAID") delete o.paidAt;
  return o;
}
// Har tab mein card ke niche kaunse time dikhane hain
const CARD_TIMES = {PENDING:[], ACCEPTED:["Pending"], COMPLETED:["Pending","Accepted"], PAID:["Pending","Accepted","Completed"], REJECTED:["Pending"]};
// har item alag line mein: naam left, quantity (aur owner ko daam) right
function itemList(text, price){
  const box = el("div", undefined, "items");
  String(text || "").split("\n").filter(l => l.trim()).forEach(line => {
    const m = line.match(/^(.*) x (\d+) = (\d+)$/), r = el("div", undefined, "item");
    r.append(el("span", m ? m[1] : line));
    if (m) r.append(el("b", "× " + m[2]));
    if (m && price) r.append(el("small", "₹" + m[3]));
    box.append(r);
  });
  return box;
}
// Reject se pehle pakka poochho (Owner aur Staff dono)
function askReject(o){
  const d = $("ask"), id = orderId(o), was = o.status;
  $("askT").textContent = "Reject Order No. " + o.no + "?";
  $("askP").textContent = (/^(Parcel|Delivery)$/.test(o.table) ? o.table : "Table " + o.table) + " · " + o.name + " · ₹" + o.total;
  d.returnValue = "";
  // har baar khaali form: reason chune bina reject nahi hoga
  const picks = [...d.querySelectorAll("input[name=why]")], box = $("whyT"), yes = d.querySelector('button[value="yes"]');
  let reason = "";
  picks.forEach(p => { p.checked = false; p.onchange = () => { $("whyE").textContent = ""; box.hidden = p.value !== "other"; if (!box.hidden) box.focus(); }; });
  box.value = ""; box.hidden = true; $("whyE").textContent = ""; $("why").hidden = false;
  yes.onclick = e => {
    const p = picks.find(x => x.checked);
    reason = !p ? "" : p.value === "other" ? box.value.trim() : p.value;
    if (reason) return;
    e.preventDefault();
    $("whyE").textContent = p ? "Reason likhein." : "Reason chunein.";
    if (p) box.focus();
  };
  d.onclose = () => {
    $("why").hidden = true; yes.onclick = null; // yahi popup table wale sawal mein bhi use hota hai
    if (d.returnValue !== "yes") return;
    // popup khula rehte doosre phone se order badal gaya ho sakta hai
    const now = orders.concat(live).find(x => orderId(x) === id);
    if (!now || now.status !== was) return say("Order No. " + o.no + " has changed. Please check it again.", true);
    save(now, "status", "REJECTED", reason);
  };
  d.showModal();
}
function card(o){
  const c = el("article", undefined, group(o)), top = el("div", undefined, "top"), body = el("div", undefined, "body"), acts = el("div", undefined, "acts");
  const info = el("div", undefined, "info");
  // upar: is tab mein kab aaya (naya order ho to order ka time)
  const at = o.since ? short(o, o.since) : o.status === "PENDING" ? o.time : "…";
  info.append(el("small", at + (o.updated ? " (updated)" : "")), el("span", GROUPS[group(o)]));
  top.append(el("b", "Order No. " + o.no), info);
  const who = el("div", undefined, "who");
  // owner card mein table upar box mein hai, yahan dobara nahi
  if (role !== "owner") who.append(el("span", o.table === "Parcel" ? "Parcel" : "Table " + o.table, "tbl"));
  who.append(el("span", o.name, "name"));
  if (o.mobile) { const a = el("a", "📞 " + o.mobile); a.href = "tel:" + o.mobile; who.append(a); }
  body.append(who, itemList(o.items, true));
  if (o.note) body.append(el("div", "Note: " + o.note, "note"));
  if (o.reason) body.append(el("div", "Reason: " + o.reason, "note"));
  acts.append(el("b", "₹" + o.total, "amt"));
  const times = [["Pending", o.date + " " + o.time], ["Accepted", o.acceptedAt], ["Completed", o.completedAt], ["Paid", o.paidAt]].filter(x => x[1] && CARD_TIMES[group(o)].includes(x[0])).map(x => x[0] + ": " + short(o, x[1]));
  if (times.length) body.append(el("div", times.join(" · "), "times"));
  BUTTONS[role][group(o)].forEach(([text, value, field = "status"]) => {
    // owner ka aage wala button upar hara hai, niche dobara nahi
    if (role === "owner" && {PENDING:"ACCEPTED", ACCEPTED:"COMPLETED", COMPLETED:"PAID"}[group(o)] === value) return;
    const b = el("button", text);
    b.disabled = busy.has(orderId(o));
    if (value === "REJECTED") b.className = "rej";
    b.onclick = () => value === "REJECTED" ? askReject(o) : save(o, field, value);
    acts.append(b);
  });
  body.append(acts);
  if (role === "owner") {
    const h = el("button", "History");
    h.onclick = () => history_(o);
    acts.append(h);
  }
  if (role !== "owner") return staffCard(o, at);
  // Owner: chhota card, dabane par poora order khulta hai
  const id = orderId(o), head = el("div", undefined, "ohead"), when = el("div", undefined, "when"), boxes = el("div", undefined, "boxes");
  const t = el("div"); // date card par nahi, list ke upar ek baar
  t.append(el("em", "Time: "), at + " · " + GROUPS[group(o)] + (o.updated ? " (updated)" : ""));
  if (o.reason) t.append(el("div", "Reason: " + o.reason));
  when.append(t); head.append(when);
  if (group(o) === "PAID") { // bill sirf paisa milne ke baad
    const pr = el("button", "🖨️ Print"); pr.onclick = e => { e.stopPropagation(); askBill(o); };
    head.append(pr);
  }
  const next = {PENDING:["✓ Accept","status","ACCEPTED"], ACCEPTED:["✓ Complete","status","COMPLETED"], COMPLETED:["₹ Paid","pay","PAID"]}[group(o)];
  if (next) {
    const b = el("button", next[0], "go");
    b.disabled = busy.has(id);
    b.onclick = e => { e.stopPropagation(); if (next[2] !== "PAID" || confirm("Mark Order No. " + o.no + " as Paid?")) save(o, next[1], next[2]); };
    head.append(b);
  }
  [["Order ID", "#" + o.no], ["Table No", o.table], ["Total", "₹" + o.total]].forEach(([k, v]) => { const x = el("div", k); x.append(el("b", v)); boxes.append(x); });
  head.onclick = boxes.onclick = () => { opened.has(id) ? opened.delete(id) : opened.add(id); show(); };
  body.hidden = !opened.has(id);
  c.append(head, boxes, body); return c;
}
const opened = new Set();
function staffCard(o, at){
  const c = el("article", undefined, "sc " + o.status), head = el("div", undefined, "sc-head"), meta = el("div", undefined, "sc-meta"), who = el("div", undefined, "sc-who"), foot = el("div", undefined, "sc-btns");
  meta.append(el("b", o.table === "Parcel" ? "Parcel" : "Table " + o.table), el("small", "Order #" + o.no + "  •  " + at + (o.updated ? " (updated)" : "")));
  head.append(meta, el("span", GROUPS[o.status], "pill"));
  who.append(el("span", o.name));
  if (o.mobile) { const a = el("a", "Call " + o.mobile); a.href = "tel:" + o.mobile; who.append(a); }
  const sum = el("div", undefined, "sc-sum"); sum.append(el("span", "Total"), el("b", "₹" + o.total));
  c.append(head, who, itemList(o.items));
  if (o.note) c.append(el("div", "Note: " + o.note, "sc-note"));
  if (o.reason) c.append(el("div", "Reason: " + o.reason, "sc-note"));
  c.append(sum);
  BUTTONS.staff[o.status].forEach(([text, value]) => {
    const kind = value === "REJECTED" ? "no" : value === "PENDING" ? "back" : "yes";
    const b = el("button", value === "COMPLETED" ? "Mark ready" : text === "Accept" ? "Accept order" : text, kind);
    b.disabled = busy.has(orderId(o));
    b.onclick = () => value === "REJECTED" ? askReject(o) : save(o, "status", value);
    foot.append(b);
  });
  c.append(foot); return c;
}
function drawStaff(){
  const n = k => live.filter(o => o.status === k).length;
  $("bellN").textContent = n("PENDING");
  const now = new Date(), f = x => now.toLocaleString("en-IN", {timeZone:"Asia/Kolkata", ...x});
  $("clock").textContent = f({weekday:"short", day:"2-digit", month:"short", year:"numeric"}) + " | " + f({hour:"2-digit", minute:"2-digit", hour12:true}).toUpperCase();
  const at = view === "profile" || view === "menu" ? view : "orders";
  document.querySelectorAll("#snav button").forEach(b => b.className = b.dataset.s === at ? "on" : "");
}
function goStaff(where, k){
  if (where === "orders") tab = k || "PENDING";
  open_(where === "profile" || where === "menu" ? where : "orders"); scrollTo(0, 0);
  if (where === "menu") loadMenu();
}
function online(ok){ $("net").textContent = ok ? "● Online" : "● Offline"; $("net").className = ok ? "" : "off"; }
let tableSel = "";
function billLines(o){
  return [SHOP.name, SHOP.address, "WhatsApp: " + SHOP.mobile, "-", "Order No. " + o.no, o.date + " " + o.time,
    (o.table === "Parcel" ? "Parcel" : "Table " + o.table) + " | " + o.name, "-",
    ...parseItems(o.items).map(i => i.qty ? [i.name + " x " + i.qty, "₹" + i.amt] : i.name), "-", ["TOTAL", "₹" + o.total],
    ...(o.note ? ["Note: " + o.note] : []), "-", "Please visit again!"];
}
function billPdf(o){
  const W = 600, c = document.createElement("canvas"), x = c.getContext("2d"), rows = [];
  x.font = "24px sans-serif";
  billLines(o).forEach(l => {
    if (l === "-" || Array.isArray(l)) return rows.push(l);
    let line = "";
    String(l).split(" ").forEach(w => { if (line && x.measureText(line + " " + w).width > W - 60) { rows.push(line); line = w; } else line = line ? line + " " + w : w; });
    rows.push(line);
  });
  c.width = W; c.height = rows.length * 38 + 60;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, c.height); x.fillStyle = "#000"; x.textBaseline = "top";
  rows.forEach((l, i) => {
    const y = 30 + i * 38;
    x.font = (i === 0 || l[0] === "TOTAL" ? "bold " : "") + "24px sans-serif";
    if (l === "-") { x.fillRect(30, y + 14, W - 60, 2); return; }
    if (Array.isArray(l)) { x.textAlign = "left"; x.fillText(l[0], 30, y, W - 180); x.textAlign = "right"; x.fillText(l[1], W - 30, y); return; }
    x.textAlign = "center"; x.fillText(l, W / 2, y, W - 60);
  });
  const img = atob(c.toDataURL("image/jpeg", .92).split(",")[1]), w = 226, h = Math.round(226 * c.height / W);
  const draw = "q " + w + " 0 0 " + h + " 0 0 cm /I Do Q";
  const objs = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 " + w + " " + h + "]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>",
    "<</Type/XObject/Subtype/Image/Width " + W + "/Height " + c.height + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + img.length + ">>\nstream\n" + img + "\nendstream",
    "<</Length " + draw.length + ">>\nstream\n" + draw + "\nendstream"];
  let pdf = "%PDF-1.4\n"; const at = [];
  objs.forEach((b, i) => { at.push(pdf.length); pdf += (i + 1) + " 0 obj\n" + b + "\nendobj\n"; });
  const xref = pdf.length;
  pdf += "xref\n0 6\n0000000000 65535 f \n" + at.map(n => String(n).padStart(10, "0") + " 00000 n \n").join("") + "trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n" + xref + "\n%%EOF";
  return new File([Uint8Array.from(pdf, ch => ch.charCodeAt(0))], "Bill-" + o.no + ".pdf", {type:"application/pdf"});
}
function askBill(o){
  const d = $("billDlg"), wa = $("bWa");
  $("bT").textContent = "Bill, Order No. " + o.no;
  $("bP").textContent = o.mobile ? "Customer: " + o.mobile : "Customer did not give a mobile number.";
  wa.hidden = !o.mobile;
  if (o.mobile) wa.href = "https://wa.me/91" + o.mobile + "?text=" + encodeURIComponent(billLines(o).map(l => l === "-" ? "----------------" : Array.isArray(l) ? l.join("  ") : l).join("\n"));
  $("bPdf").onclick = async () => {
    const file = billPdf(o);
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      try { await navigator.share({files:[file], title:file.name}); } catch(e) {}
      return;
    }
    const link = el("a"); link.href = URL.createObjectURL(file); link.download = file.name; link.click();
    say("PDF downloaded. Attach it in the customer's WhatsApp chat.");
  };
  $("bPrint").onclick = () => { d.close(); printOne(o); };
  d.showModal();
}
function printOne(o){
  const bill = el("div", undefined, "bill"), t = el("table");
  bill.append(el("h2", SHOP.name));
  if (SHOP.address) bill.append(el("p", SHOP.address));
  if (SHOP.mobile) bill.append(el("p", "WhatsApp: " + SHOP.mobile));
  bill.append(el("hr"), el("p", "Order No. " + o.no + " | " + o.date + " " + o.time),
    el("p", (o.table === "Parcel" ? "Parcel" : "Table " + o.table) + " | " + o.name));
  t.append(row(["Item","Qty","Rate","Amount"], "th"),
    ...parseItems(o.items).map(i => row([i.name, i.qty || "", i.qty ? i.amt / i.qty : "", i.qty ? i.amt : ""])));
  bill.append(t, el("h3", "Total: ₹" + o.total));
  if (o.note) bill.append(el("p", "Note: " + o.note));
  bill.append(el("p", "Please visit again!"));
  $("print").replaceChildren(bill);
  window.print();
}
const isOpen = o => !o.released && (o.status === "PENDING" || o.status === "ACCEPTED" || (o.status === "COMPLETED" && o.pay !== "PAID"));
function drawTables(){
  $("tables").replaceChildren(...Array.from({length:20}, (_, i) => {
    const n = String(i + 1), list = openOn(n);
    // jab tak koi order Paid (ya Reject) na ho, table Unavailable
    const off = !list.length && closed.has(String(n));
    const b = el("button", "Table " + n, list.length ? "busy" : off ? "shut" : "free");
    b.append(el("small", list.length ? "Occupied" : off ? "Not available" : "Available"));
    // kai order hon to sabse pehle wala stage: Pending > Processing > Completed
    const stage = ["PENDING","ACCEPTED","COMPLETED"].find(k => list.some(o => o.status === k));
    if (stage) b.append(el("small", GROUPS[stage], "stage"));
    if (list.length) b.append(el("small", "₹" + total(list)));
    b.onclick = () => { if (!list.length) return say("Table " + n + (off ? " is not available" : " is available")); tableSel = n; open_("orders"); scrollTo(0, 0); };
    const cell = el("div", undefined, list.length ? "cell busy" : off ? "cell shut" : "cell free");
    cell.append(b);
    if (list.length) {
      const free = el("button", "Free table", "freeBtn");
      free.onclick = () => askFree(n, list);
      cell.append(free);
    } else {
      const t = el("button", off ? "Turn on" : "Turn off", "freeBtn");
      t.onclick = () => setClosed(String(n), !off);
      cell.append(t);
    }
    return cell;
  }));
}
function tableSummary(){
  const cells = [...$("tables").children], n = c => cells.filter(x => x.classList.contains(c)).length;
  $("tsum").replaceChildren(...[["Occupied","busy"],["Available","free"],["Not available","shut"]].map(([text, c]) => {
    const x = el("span", text); x.prepend(el("b", n(c))); return x;
  }));
}
// Bulk: null = select mode band, warna chune hue table numbers
let picked = null, bulkRun = "";
const openOn = n => live.filter(o => String(o.table) === n && isOpen(o));
// har action sirf un tables par jin par wo lag sakta hai
function eligible(){
  const all = [...(picked || [])].sort((a, b) => a - b);
  return {
    off: all.filter(n => !openOn(n).length && !closed.has(n)),
    on: all.filter(n => !openOn(n).length && closed.has(n)),
    free: all.filter(n => openOn(n).length)
  };
}
function drawBulk(){
  if (view !== "tables") picked = null;
  $("bulk").hidden = !picked;
  document.body.classList.toggle("selecting", !!picked);
  $("selBtn").textContent = picked ? "Done" : "Select multiple";
  if (!picked) return;
  [...$("tables").children].forEach((cell, i) => {
    const n = String(i + 1), b = cell.firstChild;
    cell.classList.toggle("picked", picked.has(n));
    b.setAttribute("aria-pressed", picked.has(n));
    b.onclick = () => { if (bulkRun) return; picked.has(n) ? picked.delete(n) : picked.add(n); show(); };
  });
  const e = eligible();
  $("bulkN").textContent = bulkRun || picked.size + " selected";
  [["bOff","Turn off",e.off], ["bOn","Turn on",e.on], ["bFree","Free",e.free]].forEach(([id, text, list]) => {
    $(id).textContent = text + " (" + list.length + ")";
    $(id).disabled = !list.length || !!bulkRun;
  });
  document.querySelectorAll(".bhead button, #selBtn").forEach(b => b.disabled = !!bulkRun);
}
function askBulk(kind){
  const list = eligible()[kind], d = $("ask");
  if (!list.length || bulkRun) return;
  const word = {off:"Turn off", on:"Turn on", free:"Free"}[kind];
  const due = list.reduce((s, n) => s + total(openOn(n)), 0);
  $("askT").textContent = word + " " + list.length + " table(s)?";
  $("askP").textContent = "Table " + list.join(", ") + (kind === "free" ? ". ₹" + due + " is not marked Paid. The orders stay in your records as unpaid." : "");
  d.returnValue = "";
  d.onclose = () => { if (d.returnValue === "yes") runBulk(kind, list); };
  d.showModal();
}
// saari tables ek hi request mein; screen turant badalti hai, fail hua to wapas
async function runBulk(kind, list){
  const sent = token;
  const rows = kind === "free" ? list.flatMap(openOn) : [];
  const set = (n, on) => on ? closed.add(n) : closed.delete(n);
  const undo = n => {
    if (kind === "free") rows.forEach(o => { if (String(o.table) === n) o.released = false; });
    else set(n, kind === "on");
  };
  bulkRun = "Saving…"; busy.add("bulk"); seq++;
  if (kind === "free") rows.forEach(o => { o.released = true; });
  else list.forEach(n => set(n, kind === "off"));
  show();
  const r = await call("bulk", {kind, tables:list});
  if (sent !== token) return;
  busy.delete("bulk"); bulkRun = ""; $("selBtn").disabled = false; seq++;
  const done = r.ok ? r.done : [], failed = list.filter(n => !done.includes(n));
  failed.forEach(undo);
  // jo fail hue wahi chune rahenge, taaki dobara try ho sake
  if (picked) picked = new Set(failed);
  if (failed.length) say("Not done for Table " + failed.join(", ") + ". " + (r.error || "Please try again."), true);
  else say(list.length + " table(s) updated");
  show(); load();
}
// number likhne par wahi table; warna status ya customer ke naam se
function filterTables(){
  const q = $("tfind").value.trim().toLowerCase();
  let shown = 0;
  [...$("tables").children].forEach((cell, i) => {
    const n = String(i + 1), list = openOn(n);
    const words = [list.length ? "occupied" : closed.has(n) ? "not available" : "available", ...list.map(o => GROUPS[o.status].toLowerCase())];
    const hit = !q || (/^\d+$/.test(q) ? n === String(Number(q)) : words.some(w => w.startsWith(q)) || list.some(o => String(o.name || "").toLowerCase().includes(q)));
    cell.hidden = !hit;
    if (hit) shown++;
  });
  $("tnone").hidden = shown > 0;
}
function askFree(n, list){
  const d = $("ask"), unpaid = total(list);
  $("askT").textContent = "Make Table " + n + " available?";
  $("askP").textContent = "₹" + unpaid + " is not marked Paid. The orders stay in your records as unpaid.";
  d.returnValue = "";
  d.onclose = async () => {
    if (d.returnValue !== "yes") return;
    const r = await call("free", {table:n});
    if (!r.ok) return;
    seq++; live.forEach(o => { if (String(o.table) === n) o.released = true; });
    say("Table " + n + " is now available"); show(); load();
  };
  d.showModal();
}
function show(){
  if (!role) return;
  const sales = orders.filter(sold), paid = sales.filter(o => o.pay === "PAID");
  $("count").textContent = orders.filter(o => o.status !== "REJECTED").length;
  $("sum").textContent = money(sales);
  $("paid").textContent = money(paid);
  $("due").textContent = "₹" + (total(sales) - total(paid));
  const all = found(), keys = Object.keys(BUTTONS[role]);
  $("tabs").replaceChildren(...keys.map(k => {
    const b = el("button", GROUPS[k] + "\n" + all.filter(o => group(o) === k).length, tab === k ? "red" : "");
    b.onclick = () => { tab = k; show(); };
    return b;
  }));
  const list = tableSel ? found(live).filter(o => String(o.table) === tableSel && isOpen(o)) : all.filter(o => group(o) === tab);
  if ((tab === "PENDING" || tab === "ACCEPTED")) list.reverse();
  $("tabs").hidden = !!tableSel; $("tableTag").hidden = !tableSel;
  $("tableTag").textContent = "Table " + tableSel + " orders  ✕";
  drawStaff();
  if (role === "owner") {
    const part = (k, v) => { const x = el("span", k + ": "); x.append(el("b", v)); return x; };
    // Tables screen par neeche ka total bhi aaj ka
    const ts = view === "tables" ? live.filter(sold) : sales, tp = ts.filter(o => o.pay === "PAID");
    $("totals").replaceChildren(part("Paid", money(tp)), part("Unpaid", "₹" + (total(ts) - total(tp))), part("Total", money(ts)));
    drawTables(); tableSummary(); drawBulk(); filterTables();
  }
  // date har card par nahi, us din ke orders ke upar ek baar
  let day = "";
  $("list").replaceChildren(...list.flatMap(o => {
    if (role === "staff" || o.date === day) return [card(o)];
    day = o.date;
    return [el("div", "Date: " + day, "day"), card(o)];
  }));
  if (!list.length) $("list").append(el("p", firstLoad ? "⏳ Loading orders…" : "No orders in this list."));
  if (view === "reports") reports(all);
}
// order ki har line "naam x qty = rakam"
function parseItems(text){
  return String(text || "").split("\n").filter(l => l.trim()).map(l => {
    const m = l.match(/^(.*) x (\d+) = (\d+)$/);
    return m ? {name:m[1], qty:Number(m[2]), amt:Number(m[3])} : {name:l, qty:0, amt:0};
  });
}
function bucket(date){
  const [d, m, y] = date.split("-");
  if ($("by").value === "m") return y + "-" + m;
  const t = new Date(Date.UTC(y, m - 1, d));
  if ($("by").value === "w") t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7);
  return t.toISOString().slice(0,10);
}
function reports(all){
  const sales = all.filter(sold), paid = sales.filter(o => o.pay === "PAID"), due = sales.filter(o => o.pay !== "PAID");
  table("summary", ["", "Value"], [["Total orders", all.filter(o => o.status !== "REJECTED").length], ...Object.entries(STATUS).map(([k,t]) => [t + " orders", all.filter(o => o.status === k).length]), ["Total sales", money(sales)], ["Paid sales", money(paid)], ["Unpaid amount", money(due)]]);
  const sold_ = new Map();
  sales.forEach(o => parseItems(o.items).forEach(i => {
    if (!i.qty) return;
    const x = sold_.get(i.name) || {qty:0, amt:0};
    x.qty += i.qty; x.amt += i.amt; sold_.set(i.name, x);
  }));
  table("topItems", ["Item","Qty","Sales"], [...sold_].sort((a, b) => b[1].qty - a[1].qty || b[1].amt - a[1].amt).map(([name, x]) => [name, x.qty, "₹" + x.amt]));
  const days = [...new Set(sales.map(o => o.date))];
  table("days", ["Date","Orders","Sales","Paid","Unpaid"], days.map(d => { const l = sales.filter(o => o.date === d); return [d, l.length, money(l), money(l.filter(o => o.pay === "PAID")), money(l.filter(o => o.pay !== "PAID"))]; }));
  table("pays", ["Payment","Orders","Amount"], [["Paid", paid.length, money(paid)], ["Unpaid", due.length, money(due)]]);
  const sums = {};
  sales.forEach(o => { const k = bucket(o.date); sums[k] = (sums[k] || 0) + (Number(o.total) || 0); });
  const max = Math.max(1, ...Object.values(sums));
  $("chart").replaceChildren(...Object.keys(sums).sort().map(k => {
    const r = el("div", undefined, "bar"), line = el("i");
    line.style.width = sums[k] / max * 100 + "%";
    const track = el("div"); track.append(line);
    r.append(el("span", ($("by").value === "w" ? "Week " : "") + dmy(k)), track, el("b", "₹" + sums[k]));
    return r;
  }));
  if (!sales.length) $("chart").append(el("p", "No sales in this period."));
}
// o diya ho to ek order ki history (date title mein hai), warna poora Audit Log
function logTable(log, title, o){
  $("logTitle").textContent = title;
  const word = v => v === "ACCEPTED" ? "PROCESSING" : v;
  const change = r => r[6] ? word(r[6]) + " → " + word(r[7]) + (r[9] ? " (" + r[9] + ")" : "") : r[9];
  if (o) return table("log", ["Time","User","Change"], log.map(r => [short(o, r[0]), r[1], change(r)]));
  let day = "";
  const rows = [row(["Time","User","Action","Order","Change"], "th")];
  log.forEach(r => {
    const d = r[0].split(" ")[0];
    if (d !== day) { day = d; const tr = row(["Date: " + d], "th"); tr.firstChild.colSpan = 5; rows.push(tr); }
    rows.push(row([short({date:d}, r[0]), r[1], r[3], r[8] ? r[8] + (r[4] === d ? "" : " (" + r[4].slice(0,5) + ")") : "", change(r)]));
  });
  $("log").replaceChildren(...rows);
}
// ek order ke chaaron time turant, poori history server se aate hi
async function history_(o){
  open_("audit"); scrollTo(0, 0);
  const title = "Order No. " + o.no + " (" + o.date + ")";
  $("timeTitle").textContent = title + " time"; $("timeBox").hidden = false;
  const times = log => {
    const last = (action, to) => { const x = log.filter(r => r[3] === action && r[7] === to && (to !== "ACCEPTED" || r[6] === "PENDING")).pop(); return x && x[0]; };
    const stage = (done, t) => done && t ? short(o, t) : "Not recorded";
    table("times", ["Stage","Time"], [
      ["Pending", short(o, o.date + " " + o.time)],
      ["Accepted", stage(o.status !== "PENDING" && o.status !== "REJECTED", last("STATUS","ACCEPTED") || o.acceptedAt)],
      ["Completed", stage(o.status === "COMPLETED", last("STATUS","COMPLETED") || o.completedAt)],
      ...(role === "owner" ? [["Paid", stage(o.pay === "PAID", last("PAYMENT","PAID") || o.paidAt)]] : [])]);
  };
  times([]);
  const wanted = $("logTitle").textContent = title + " all history";
  $("log").replaceChildren(row(["⏳ Loading…"]));
  const r = await call("history", {date:o.date, key:o.key});
  if (r.ok && $("logTitle").textContent === wanted) { times(r.log); logTable(r.log, wanted, o); }
}
