// Admin panel ki settings ko customer page aur owner/staff panel par lagata hai
const SD_URL = "https://script.google.com/macros/s/AKfycbySTfyrXPXOhBB0ZvSq-2kUCB8PTiBfOx9kkYY3rOoEJu171L0Y8_uAvXPMtGnlH2PX/exec";
let CFG = {};
try { CFG = JSON.parse(localStorage.getItem("sdCfg")) || {}; } catch (e) {}

const SD = (() => {
  const q = s => document.querySelector(s);
  const inTime = (from, to) => {
    if (!from || !to || from === to) return true;
    const now = new Date().toLocaleTimeString("en-GB", {timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit"});
    return from < to ? now >= from && now < to : now >= from || now < to;
  };
  const delivery = () => CFG.deliveryOn !== false && inTime(CFG.delFrom, CFG.delTo);
  const isOpen = dlv => inTime(CFG.openTime, CFG.closeTime) && (dlv ? delivery() : inTime(CFG.dineFrom, CFG.dineTo));

  function apply(){
    const hindi = CFG.showHindi && CFG.hindiName ? CFG.hindiName : "";
    const logo = q("header h1 img.logo") || q("#login .logo");
    if (logo && CFG.logo) logo.src = CFG.logo;
    if (q("#login")) { // owner / staff panel
      const title = CFG.panelName || CFG.name;
      if (title) { document.title = title + " Orders"; q("#shead h1").textContent = title; q("#form h2").textContent = title; }
      if (hindi) q("#form p").textContent = hindi;
      return;
    }
    // customer page
    if (CFG.name) document.title = CFG.name;
    const h1 = q("header h1");
    if (CFG.name || hindi) {
      const d = document.createElement("div");
      d.textContent = [CFG.name, hindi].filter(Boolean).join(" · ");
      d.style.cssText = "font-size:1.2rem;font-weight:800";
      h1.append(d);
    }
    const address = q("header h1 + p");
    if (CFG.address && address) address.textContent = "📍 " + CFG.address;
    if (CFG.phone) { const a = q('header a[href^="tel:"]'); if (a) a.href = "tel:+91" + CFG.phone; }
    if (CFG.mapLink) { const a = q('header a[href*="maps"]'); if (a) a.href = CFG.mapLink; }
    if (CFG.openTime && CFG.closeTime) { const p = q("#hours"); if (p) { p.textContent = "🕒 " + CFG.openTime + " - " + CFG.closeTime; p.hidden = false; } }
    if (!delivery()) document.head.insertAdjacentHTML("beforeend", "<style>#dl,#dbox{display:none!important}</style>");
  }

  // owner panel ka bill: admin ke chune hue hisse hi chhapte hain
  function bill(){
    const on = k => CFG[k] !== false;
    const where = o => o.table === "Parcel" || o.table === "Delivery" ? o.table : "Table " + o.table;
    const who = o => [on("billTable") && where(o), on("billCustomer") && o.name].filter(Boolean).join(" | ");
    const head = o => "Order No. " + o.no + (on("billDate") ? " | " + o.date + " " + o.time : "");
    const foot = () => CFG.billFooter || "Please visit again!";
    window.billLines = o => [SHOP.name, on("billAddress") && SHOP.address, on("billPhone") && "WhatsApp: " + SHOP.mobile, "-", head(o), who(o), "-",
      ...parseItems(o.items).map(i => i.qty ? [i.name + " x " + i.qty, "₹" + i.amt] : i.name), "-", ["TOTAL", "₹" + o.total],
      on("billNote") && o.note && "Note: " + o.note, "-", foot()].filter(Boolean);
    window.printOne = o => {
      const box = el("div", undefined, "bill"), t = el("table");
      box.append(el("h2", SHOP.name));
      if (on("billAddress")) box.append(el("p", SHOP.address));
      if (on("billPhone")) box.append(el("p", "WhatsApp: " + SHOP.mobile));
      box.append(el("hr"), el("p", head(o)), el("p", who(o)));
      t.append(row(["Item","Qty","Rate","Amount"], "th"),
        ...parseItems(o.items).map(i => row([i.name, i.qty || "", i.qty ? i.amt / i.qty : "", i.qty ? i.amt : ""])));
      box.append(t, el("h3", "Total: ₹" + o.total));
      if (on("billNote") && o.note) box.append(el("p", "Note: " + o.note));
      box.append(el("p", foot()));
      $("print").replaceChildren(box);
      window.print();
    };
  }

  // nayi settings aayi ho to page ek baar reload (agar user ne abhi kuch chheda nahi)
  let touched = false;
  addEventListener("pointerdown", () => touched = true, {once:true});
  fetch(SD_URL, {method:"POST", body:JSON.stringify({sd:"get"})}).then(r => r.json()).then(r => {
    if (!r.ok || !r.cfg) return;
    const text = JSON.stringify(r.cfg);
    if (text === JSON.stringify(CFG)) return;
    localStorage.setItem("sdCfg", text);
    if (!touched) location.reload();
  }).catch(() => {});

  apply();
  return {isOpen, delivery, bill};
})();
