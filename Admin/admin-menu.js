// Menu: ek click mein dish khatam / wapas available
let menuList = [];
let menuSeq = 0, menuFetched = false;
function saveMenu(){ try { localStorage.setItem("sdMenu", JSON.stringify(menuList)); } catch(e) {} }
async function loadMenu(){
  const n = ++menuSeq;
  if (!menuList.length) try { menuList = JSON.parse(localStorage.getItem("sdMenu")) || []; } catch(e) {}
  if (menuList.length) drawMenu(); else $("mlist").replaceChildren(el("p", "⏳ Loading…"));
  const r = await call("menu");
  if (n !== menuSeq) return;
  if (r.ok) { menuList = r.items; saveMenu(); drawMenu(); }
  else if (!menuList.length) $("mlist").replaceChildren(el("p", "Menu did not load. Open Menu again."));
}
function drawMenu(){
  const q = $("mfind").value.trim().toLowerCase(), groups = new Map();
  menuList.filter(x => (x.name + " " + x.hindi + " " + x.category).toLowerCase().includes(q))
    .forEach(x => { if (!groups.has(x.category)) groups.set(x.category, []); groups.get(x.category).push(x); });
  const off = menuList.filter(x => x.off).length;
  $("mcount").textContent = menuList.length + " items" + (off ? ", " + off + " not available" : "");
  $("addBtn").hidden = role !== "owner";
  const boxes = [...groups].map(([cat, list]) => {
    const box = el("div", undefined, "mcat");
    box.append(el("h3", cat || "Uncategorized"));
    list.forEach(x => {
      const line = el("div", undefined, x.off ? "mrow isoff" : "mrow"), name = el("div", undefined, "mname");
      name.append(el("b", x.name));
      if (x.hindi) name.append(el("small", x.hindi));
      // purana Code.gs daam nahi bhejta: tab daam mat dikhao
      if (x.full) name.append(el("span", x.half ? "Full ₹" + x.full + "  |  Half ₹" + x.half : "₹" + x.full));
      const b = el("button", undefined, x.off ? "sw off" : "sw");
      b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!x.off));
      b.type = "button";
      b.setAttribute("aria-label", x.off ? "Make " + x.name + " available" : "Mark " + x.name + " not available");
      b.onclick = async () => {
        const off = !x.off;
        menuSeq++; x.off = off; drawMenu();
        const r = await call("item", {row:x.row, name:x.name, off});
        if (r.ok) { saveMenu(); say(x.name + (off ? " marked not available" : " is available again")); }
        else { x.off = !off; drawMenu(); }
      };
      const right = el("div", undefined, "mright");
      if (x.off) right.append(el("em", "Not available"));
      right.append(b);
      if (role === "owner") {
        const ed = el("button", "✎ Edit", "edit");
        ed.type = "button"; ed.onclick = () => openEdit(x);
        right.append(ed);
      }
      line.append(name, right); box.append(line);
    });
    return box;
  });
  $("mlist").replaceChildren(...(boxes.length ? boxes : [el("p", "No dish found.")]));
}
// "I don't know": dish ke naam se milti category, na mile to bina category
const HINTS = [["south", /dosa|idli|uttapam|vada|sambh?ar/], ["chinese", /noodle|manchurian|chowmein|fried rice|chilli/], ["pizza", /pizza/], ["burger", /burger/],
  ["sandwich", /sandwich|toast/], ["pasta", /pasta|macaroni/], ["momo", /momo/], ["soup", /soup/], ["drink", /shake|lassi|coffee|juice|soda|cold|mojito|water/], ["snack", /samosa|kachori|poha|pakod|pav|chaat|fries/]];
function guessCategory(name){
  const n = name.toLowerCase(), cats = [...new Set(menuList.map(x => x.category))].filter(Boolean);
  for (const [part, words] of HINTS) {
    const c = words.test(n) && cats.find(x => x.toLowerCase().includes(part));
    if (c) return c;
  }
  // warna jis category mein aise naam wali dish pehle se ho
  const mine = n.split(/\s+/).filter(w => w.length > 2 && !/^(veg|special|spl|sharma's|masala|plain|paneer|cheese|butter)$/.test(w));
  let best = "", top = 0;
  cats.forEach(c => {
    const score = menuList.filter(x => x.category === c && x.name.toLowerCase().split(/\s+/).some(w => mine.includes(w))).length;
    if (score > top) { top = score; best = c; }
  });
  return best;
}
function showGuess(){
  const name = $("aName").value.trim();
  $("aHint").textContent = $("aCat").value !== "__auto" ? "" : !name ? "Type the item name to see the category." : "Category: " + (guessCategory(name) || "Uncategorized (no match found)");
  if ($("aCat").value === "__suggest") showSuggestions(name);
}
// "Suggest category": 3 tak sujhav, admin jis par tap kare wahi lagegi
const NAMES = {south:"South Indian", chinese:"Chinese", pizza:"Pizza", burger:"Burger", sandwich:"Sandwich", pasta:"Pasta", momo:"Momos", soup:"Soup", drink:"Cold Drinks", snack:"Indian Snacks"};
function showSuggestions(name){
  if (!name) { $("aHint").textContent = "Type the item name to see suggestions."; return; }
  const cats = [...new Set(menuList.map(x => x.category))].filter(Boolean), found = [];
  const add = c => { if (c && !found.some(x => x.toLowerCase() === c.toLowerCase())) found.push(c); };
  add(guessCategory(name));
  HINTS.forEach(([part, words]) => { if (words.test(name.toLowerCase())) add(cats.find(x => x.toLowerCase().includes(part)) || NAMES[part]); });
  const words = name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  cats.filter(c => menuList.some(x => x.category === c && x.name.toLowerCase().split(/\s+/).some(w => words.includes(w)))).forEach(add);
  if (!found.length) { $("aHint").textContent = "No suggestion found. Choose a category from the list."; return; }
  $("aHint").replaceChildren(...found.slice(0, 3).map(c => {
    const have = cats.includes(c), b = el("button", have ? c : c + " (new)");
    b.type = "button";
    b.onclick = () => {
      $("aCat").value = have ? c : "__new"; $("newBox").hidden = have; if (!have) $("aNew").value = c;
      $("aHint").textContent = ""; $("addErr").textContent = "";
    };
    return b;
  }));
}
function openAdd(){
  $("addForm").reset(); $("addErr").textContent = "";
  const opt = (value, text) => { const o = el("option", text); o.value = value; return o; };
  $("aCat").replaceChildren(opt("", "Choose category"), ...[...new Set(menuList.map(x => x.category))].filter(Boolean).map(c => opt(c, c)), opt("__new", "+ Create new category"), opt("__none", "Uncategorized"), opt("__auto", "Auto-select category"), opt("__suggest", "Suggest category"));
  $("aHint").textContent = "";
  $("newBox").hidden = true;
  $("addDlg").showModal();
}
async function saveItem(e){
  e.preventDefault();
  const v = id => $(id).value.trim();
  const pick = v("aCat"), data = {category:pick === "__new" ? v("aNew") : pick === "__none" ? "" : pick === "__auto" ? guessCategory(v("aName")) : pick, name:v("aName"), hindi:v("aHindi"), full:v("aFull"), half:v("aHalf")};
  const bad = pick === "__suggest" ? "Tap a suggested category, or choose one from the list." : !pick || (pick === "__new" && !data.category) ? "Choose or create a category." : !data.name ? "Enter the item name." : !/^[1-9]\d*$/.test(data.full) ? "Enter the price in numbers." :
    data.half && !(/^[1-9]\d*$/.test(data.half) && +data.half < +data.full) ? "Half price must be less than full price." : "";
  $("addErr").textContent = bad;
  if (bad) return;
  $("addSave").disabled = true;
  const r = await call("add", data);
  $("addSave").disabled = false;
  if (!r.ok) { $("addErr").textContent = r.error || "Item was not saved."; return; }
  $("addDlg").close(); say(data.name + " added" + (data.category ? " in " + data.category : " as Uncategorized")); $("mfind").value = ""; loadMenu();
}
let editing = null;
function openEdit(x){
  editing = x;
  $("eT").textContent = x.name; $("eFull").value = x.full || ""; $("eHalf").value = x.half || "";
  $("eErr").textContent = ""; $("eSave").disabled = $("eDel").disabled = false;
  $("editDlg").showModal();
}
async function sendEdit(action, data, done){
  const x = editing;
  $("eSave").disabled = $("eDel").disabled = true;
  const r = await call(action, {row:x.row, name:x.name, ...data});
  $("eSave").disabled = $("eDel").disabled = false;
  if (!r.ok) { $("eErr").textContent = r.error || "Not saved. Please try again."; return; }
  $("editDlg").close(); say(x.name + done); loadMenu();
}
$("editForm").onsubmit = e => {
  e.preventDefault();
  const full = $("eFull").value.trim(), half = $("eHalf").value.trim();
  const bad = !/^[1-9]\d*$/.test(full) ? "Enter the price in numbers." : half && !(/^[1-9]\d*$/.test(half) && +half < +full) ? "Half price must be less than full price." : "";
  $("eErr").textContent = bad;
  if (!bad) sendEdit("price", {full, half}, " price updated");
};
$("eDel").onclick = () => { if (confirm("Delete " + editing.name + " from the menu? This cannot be undone here.")) sendEdit("remove", {}, " deleted"); };
$("eClose").onclick = () => $("editDlg").close();
