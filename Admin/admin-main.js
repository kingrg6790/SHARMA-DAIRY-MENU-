function open_(v){
  view = v; $("timeBox").hidden = true;
  if (v !== "settings") { $("new").value = ""; hidePassword(); }
  ["orders","tables","menu","reports","audit","settings","profile","marketing","qr"].forEach(x => $("v-" + x).hidden = x !== v);
  $("tools").hidden = role === "staff" ? v !== "orders" : v === "audit" || v === "settings" || v === "tables" || v === "menu" || v === "marketing" || v === "qr";
  $("clear").hidden = v !== "reports";
  $("totals").hidden = v === "menu" || v === "settings" || v === "marketing" || v === "qr";
  document.querySelectorAll("#nav button").forEach(b => b.className = b.dataset.view === v ? "on" : "");
  show();
}

const HEAD = ["Date","Time","Order No","Name","Mobile","Table","Items","Note","Total","Status","Payment","Accepted at","Completed at","Paid at","Reason"];
const line = o => [o.date, o.time, o.no, o.name, o.mobile, o.table, o.items, o.note, o.total, STATUS[o.status], o.pay === "PAID" ? "Paid" : "Unpaid", o.acceptedAt || "", o.completedAt || "", o.paidAt || "", o.reason || ""];
$("csv").onclick = () => {
  const cell = v => { let s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const text = [HEAD, ...found().map(line)].map(r => r.map(cell).join(",")).join("\r\n");
  const a = el("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + text], {type:"text/csv"}));
  a.download = "orders_" + $("from").value + "_" + $("to").value + ".csv";
  a.click();
};
$("prn").onclick = () => {
  const list = found(), sales = list.filter(sold), paid = sales.filter(o => o.pay === "PAID"), t = el("table");
  t.append(row(HEAD.slice(0,11), "th"), ...list.map(o => row(line(o).slice(0,11))));
  $("print").replaceChildren(el("h2", "Sharma Dairy: " + dmy($("from").value) + " to " + dmy($("to").value)),
    el("p", "Sales " + money(sales) + " | Paid " + money(paid) + " | Unpaid ₹" + (total(sales) - total(paid))), t);
  window.print();
};

function leave(text){
  mkClear();
  $("ask").close("no"); $("addDlg").close(); $("editDlg").close();
  clearInterval(timer); stopAlarm(); if (lock) lock.release().catch(() => {}); seq++; token = role = ""; orders = []; live = []; seen = new Set(); busy.clear();
  $("list").replaceChildren(); $("print").replaceChildren(); ["summary","topItems","days","pays","log","chart"].forEach(i => $(i).replaceChildren());
  $("pw").reset(); $("sec").reset(); $("secState").textContent = ""; $("find").value = ""; $("export").open = false;
  $("panel").hidden = true; $("login").hidden = false; document.body.classList.remove("own", "staff"); tableSel = ""; opened.clear(); picked = null; bulkRun = ""; $("tfind").value = ""; $("bulk").hidden = true; document.body.classList.remove("selecting"); $("selBtn").disabled = false; $("pin").value = ""; showPin(false); $("err").textContent = text || "";
}
function showPin(on){
  $("pin").type = on ? "text" : "password";
  $("eye").textContent = on ? "Hide" : "Show"; $("eye").setAttribute("aria-pressed", on);
}
$("eye").onclick = () => showPin($("pin").type === "password");
document.querySelectorAll("#form .roles button").forEach(b => b.onclick = () => {
  $("user").value = b.dataset.u; $("err").textContent = "";
  document.querySelectorAll("#form .roles button").forEach(x => x.setAttribute("aria-pressed", x === b));
});
// login page khulte hi server ko jaga do, taaki Login dabane par kam intezaar ho
fetch(URL_ + "?q=ping", {cache:"no-store"}).catch(() => {});
$("form").onsubmit = async e => {
  e.preventDefault();
  $("go").disabled = true; $("err").textContent = "Please wait…";
  try {
    let device = "";
    try { device = localStorage.getItem("sdAdminDevice") || ""; } catch (e) {}
    if (!device) {
      device = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem("sdAdminDevice", device); } catch (e) {}
    }
    const r = await api("login", {user:$("user").value, password:$("pin").value, device});
    if (!r.ok) { $("err").textContent = r.error || "Login failed"; return; }
    token = r.token; role = r.role; tab = "PENDING";
    $("pin").value = ""; showPin(false); $("err").textContent = ""; $("login").hidden = true; $("panel").hidden = false;
    $("who").textContent = role === "owner" ? "Owner" : "Staff";
    $("panelName").textContent = role === "owner" ? "Admin Panel" : "Staff Panel";
    $("ownerMenu").style.display = role === "owner" ? "contents" : "none";
    $("stats").hidden = true; $("bar").hidden = false; document.body.classList.toggle("own", role === "owner"); document.body.classList.toggle("staff", role === "staff");
    tableSel = ""; opened.clear();
    $("period").value = "0"; $("fStatus").value = $("fPay").value = ""; setPeriod();
    firstLoad = true; dayNow = today(); open_("orders"); load(); clearInterval(timer); timer = setInterval(load, 15000); awake();
  } catch(err) { $("err").textContent = "Could not connect to the server. Check your internet."; }
  finally { $("go").disabled = false; }
};
$("out").onclick = () => { api("logout").catch(() => {}); leave(""); };
document.querySelectorAll("[data-view]").forEach(b => b.onclick = async () => {
  $("export").open = false; tableSel = ""; open_(b.dataset.view);
  if (view === "settings") { security(); delivery(); }
  if (view === "menu") loadMenu();
    if (view === "audit") {
    let pick = $("auditDate");
    if (!pick) { pick = el("input"); pick.type = "date"; pick.id = "auditDate"; pick.value = new Date().toLocaleDateString("en-CA"); $("logTitle").after(pick); }
    const load = async () => { const day = dmy(pick.value); $("log").replaceChildren(); const r = await call("audit", {date: day}); if (r.ok) logTable(r.log, "Audit Log: " + day); };
    pick.onchange = load; load();
  } { $("logTitle").textContent = "Audit Log"; $("log").replaceChildren(); const r = await call("audit"); if (r.ok) logTable(r.log, "Audit Log (last 200)"); }
});
$("export").querySelector("div").addEventListener("click", () => { $("export").open = false; });
// 24 characters: capital, small, number aur special sab zaroor (milte-julte 0/O, 1/l/I nahi)
function strongPassword(){
  const sets = ["ABCDEFGHJKMNPQRSTUVWXYZ", "abcdefghjkmnpqrstuvwxyz", "23456789", "!@#$%^&*()-_=+[]{}:;,.?/<>~|"];
  const all = sets.join(""), limit = 4294967296 - 4294967296 % all.length, box = new Uint32Array(1);
  const pick = () => { do crypto.getRandomValues(box); while (box[0] >= limit); return all[box[0] % all.length]; };
  let p;
  do p = Array.from({length:24}, pick).join("");
  while (!sets.every(s => [...p].some(c => s.includes(c))));
  return p;
}
function hidePassword(){ $("new").type = "password"; $("copyPw").hidden = $("pwHint").hidden = true; }
$("suggest").onclick = () => {
  $("new").value = strongPassword(); $("new").type = "text";
  $("copyPw").hidden = $("pwHint").hidden = false;
};
$("copyPw").onclick = async () => {
  try { await navigator.clipboard.writeText($("new").value); say("Password copied"); }
  catch(e) { $("new").select(); say("Could not copy. Press and hold the password to copy it.", true); }
};
$("pw").onreset = hidePassword;
$("pw").onsubmit = async e => {
  e.preventDefault();
  const target = $("target").value, r = await call("password", {target, current:$("cur").value, password:$("new").value});
  if (!r.ok) return;
  $("pw").reset();
  if (target === "owner") leave("Password changed. Log in with the new password."); else say("Staff password changed");
};
// Advanced Security: "chalu" tabhi dikhao jab server khud confirm kare
function deliveryView(){
  $("dMore").hidden = !$("dOn").checked;
  $("dI").hidden = !$("dIOn").checked; $("dA").hidden = !$("dAOn").checked;
}
async function delivery(data){
  const r = await call("delivery", data);
  if (!r.ok) return;
  const x = r.delivery;
  $("dOn").checked = !!x.on; $("dIOn").checked = !!x.minItemsOn; $("dAOn").checked = !!x.minAmountOn;
  $("dI").value = x.minItems || ""; $("dA").value = x.minAmount || ""; deliveryView();
  if (data) say("Home delivery settings saved");
}
["dOn","dIOn","dAOn"].forEach(i => $(i).onchange = deliveryView);
$("dSave").onclick = () => delivery({set:true, on:$("dOn").checked, minItemsOn:$("dIOn").checked, minItems:$("dI").value.trim(), minAmountOn:$("dAOn").checked, minAmount:$("dA").value.trim()});
async function security(data){
  const state = $("secState"), sent = token;
  $("secOn").disabled = $("secOff").disabled = true; state.className = ""; state.textContent = "Checking…";
  let r;
  try { r = await api("security", {active:true, ...data}); } catch(e) { r = {ok:false, error:"Internet or server problem."}; }
  $("secOn").disabled = $("secOff").disabled = false;
  if (sent !== token || r.stale) return;
  const x = r.ok && r.security;
  if (!x) { state.className = ""; state.textContent = "Status unavailable. Security must be set up on the server." + (r.error ? " (" + r.error + ")" : ""); return; }
  state.className = x.on ? "on" : "off"; $("secOff").hidden = !x.on;
  state.textContent = x.on ? "On  |  Current code: " + x.code : "Off  |  Orders do not need a code";
  if (data && data.set) { $("secCode").value = ""; say(x.on ? "Security enabled" : "Security disabled"); }
}
$("sec").onsubmit = e => { e.preventDefault(); security({set:true, on:true, code:$("secCode").value}); };
$("secOff").onclick = () => security({set:true, on:false});
$("backup").onclick = async () => { const r = await call("backup"); if (r.ok) say("Backup created: " + r.name); };
$("mfind").oninput = drawMenu;
$("aCat").onchange = () => { $("newBox").hidden = $("aCat").value !== "__new"; if (!$("newBox").hidden) $("aNew").focus(); showGuess(); };
$("aName").oninput = showGuess;
$("addBtn").onclick = openAdd; $("addForm").onsubmit = saveItem; $("addClose").onclick = () => $("addDlg").close();
$("period").onchange = $("from").onchange = $("to").onchange = () => { seq++; orders = []; firstLoad = true; setPeriod(); show(); load(); };
document.querySelectorAll("#snav button").forEach(b => b.onclick = () => goStaff(b.dataset.s));
$("bell").onclick = () => { tableSel = ""; showToday(); goStaff("orders", "PENDING"); };
$("soundTest").onclick = () => { audio = audio || new AudioContext(); beep(); };
$("out2").onclick = () => $("out").click();
addEventListener("offline", () => online(false)); addEventListener("online", () => online(true));
$("selBtn").onclick = () => { picked = picked ? null : new Set(); show(); };
document.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => {
  const all = [...$("tables").children].flatMap((c, i) => c.hidden ? [] : [String(i + 1)]), k = b.dataset.pick;
  picked = new Set(k === "all" ? all : k === "busy" ? all.filter(n => openOn(n).length) : []);
  show();
});
$("bOff").onclick = () => askBulk("off"); $("bOn").onclick = () => askBulk("on"); $("bFree").onclick = () => askBulk("free");
$("tfind").oninput = filterTables;
$("tableTag").onclick = () => { tableSel = ""; show(); };
$("find").oninput = $("fStatus").onchange = $("fPay").onchange = $("by").onchange = show;
$("clear").onclick = () => { $("find").value = ""; $("fStatus").value = $("fPay").value = ""; show(); };
document.addEventListener("click", () => { try { audio = audio || new AudioContext(); audio.resume(); } catch(e) {} });
$("from").value = $("to").value = today(); setPeriod(); SD.bill();
