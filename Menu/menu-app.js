const $=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function btn(text,fn,cls){const b=el("button",text,cls);b.type="button";b.onclick=fn;return b}
const rows=list=>list.split("\n").map(r=>r.split("|"));
const PRICE=new Map();
function fillPrices(){for(const list of Object.values(DATA))for(const[n,,f,half]of rows(list)){if(half){PRICE.set(n+" (Full)",+f);PRICE.set(n+" (Half)",+half)}else PRICE.set(n,+f)}}
fillPrices();
let cat="All",cart=new Map(),sentNo="",sentSig="",updated=false,saved=false,shopTotal=0,orderKey="",sheetLoaded=false,reserved="",reserving=null;
let shopRates={}; // server ke rate, bill inhi se banta hai
const sheetOff=new Set();let liveOff=null; // khatam dishes
const isOff=k=>(liveOff||sheetOff).has(k.replace(/ \((Full|Half)\)$/,""));
try{localStorage.removeItem("sdCart")}catch(e){}
const total=()=>[...cart].reduce((s,[k,q])=>s+PRICE.get(k)*q,0);
function change(k,d){
const q=(cart.get(k)||0)+d;q>0?cart.set(k,q):cart.delete(k);
$("done").replaceChildren();render();draw();
if(d>0&&!$("dlg").open){$("toast").textContent=`✓ ${k} added`;$("toast").className="show";clearTimeout(window.tt);window.tt=setTimeout(()=>$("toast").className="",1600)}}
function step(k){const s=el("div","","step");s.append(btn("−",()=>change(k,-1),"add"),el("b",String(cart.get(k))),btn("+",()=>change(k,1),"add"));return s}
function pic(c){const i=el("i",PICS[c]?"":EMOJI[c]||"🍽️");if(PICS[c])i.style.backgroundImage=`url("${PICS[c]}")`;i.setAttribute("aria-hidden","true");return i}
function chips(){const x=$("chips").scrollLeft;$("chips").replaceChildren(...["All",...Object.keys(DATA).filter(Boolean)].map(c=>{const b=btn(c,()=>{cat=c;$("q").value="";chips();render()},c===cat?"on":"");b.prepend(pic(c));return b}));$("chips").scrollLeft=x}
const BEST=["Sharma's Spl. Dosa","Masala Dosa"];
const isOn=id=>$(id).getAttribute("aria-checked")==="true"||$(id).getAttribute("aria-pressed")==="true";
function render(){
const norm=t=>t.toLowerCase().replace(/sch/g,"sh"),q=norm($("q").value.trim()),out=[],found=[];
for(const[c,list]of Object.entries(DATA)){
if(!q&&cat!=="All"&&cat!==c)continue;
for(const r of rows(list)){
const nv=/chicken|mutton|fish|\begg\b|anda/i.test(r[0]);
if(!norm(r[0]+" "+r[1]+" "+c).includes(q))continue;
if(isOn("veg")&&nv||isOn("nonveg")&&!nv||isOn("best")&&!BEST.includes(r[0]))continue;
found.push([c,r])}}
const dir=isOn("lo")?1:isOn("hi")?-1:0;
if(dir)found.sort((a,b)=>dir*(a[1][2]-b[1][2]));
let last="";
for(const[c,[n,h,f,half]]of found){
if(!dir&&c&&c!==last)out.push(el("h2",c));
last=c;
const row=el("div","",n.startsWith("Sharma")?"item sp":"item"),name=el("div",n,"nm"),btns=el("div","","btns");
name.append(el("small",h));
const src=IMG["d:"+n]||PICS[c],ph=el(src?"img":"span",src?"":EMOJI[c]||"🍽️","ph");
if(src){ph.src=src;ph.alt="";ph.loading="lazy"}
if(isOff(n))btns.append(el("small","Currently not available"));
else for(const[size,p]of half?[["Full",f],["Half",half]]:[["",f]]){
const k=size?`${n} (${size})`:n,r=el("div","","r");
r.append(el("b",`${size} ₹${p}`.trim()));
if(cart.has(k))r.append(step(k));
else{const a=btn("ADD",()=>change(k,1),"add");a.setAttribute("aria-label",`Add ${k}`);r.append(a)}
btns.append(r)}
row.append(ph,name,btns);out.push(row)}
if(!out.length)out.push(el("p",isOn("nonveg")?"Non-veg dish available nahi hai.":"No dish found. Try another word."));
$("menu").replaceChildren(...out)}
function draw(){
const count=[...cart.values()].reduce((s,q)=>s+q,0);
$("open").replaceChildren(el("span",count?`${count} Item${count>1?"s":""} added`:"No items yet"),el("span","View Cart ›"));
const list=[...cart].map(([k,q])=>{const r=el("div","","item"),m=k.match(/^(.*) \((Full|Half)\)$/),info=el("div","","vinfo"),tx=el("div",m?m[1]:k);
if(m)tx.append(el("small",m[2]));
info.append(el("i","","veg"),tx);r.append(info,step(k),el("div",`₹${PRICE.get(k)*q}`,"cprice"));return r});
$("cart").replaceChildren(...list);$("send").hidden=!cart.size;
payUI();$("new").hidden=true;$("cancel").hidden=!sentNo;$("cancel").textContent=`Cancel order ${sentNo}`} // naya order: pichhla accept hote hi apne aap
const PAYS=CFG.payments||[{id:"cash",label:"Cash Payment",info:"",upi:false,dine:true,par:true,del:true},{id:"upi",label:"UPI",info:"",upi:true,dine:true,par:true,del:true}];
const UPI_ID=PAYS.some(p=>p.upi&&(p.dine||p.par||p.del))?CFG.upiId||"hariomrg@ybl":""; // Owner ke Payment settings se
const payList=()=>PAYS.filter(p=>p[{dlv:"del",parcel:"par",dine:"dine"}[orderType()]]);
const curPay=()=>payList().find(p=>p.id===$("pm").value)||null;
// parcel/delivery packaging charge (kaam 13)
const packCharge=()=>cart.size?Number({dlv:CFG.packDel,parcel:CFG.packParcel}[orderType()])||0:0;
let IMG={};try{IMG=JSON.parse(localStorage.getItem("sdImg"))||{}}catch(e){}
const useImages=()=>{for(const k in IMG)if(k.startsWith("c:"))PICS[k.slice(2)]=IMG[k]};
useImages();
const orderType=()=>!$("dl").hidden&&$("dlv").checked?"dlv":$("parcel").checked?"parcel":"dine";
const upiLink=(no,amt)=>`upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent("Sharma Dairy")}&am=${amt}&cu=INR&tn=${encodeURIComponent("Order "+no)}`;
// Parcel/delivery: cart par hi payment chunein. Dine in: pehle order, baad mein pay
function payUI(){
const list=payList(),sel=$("pm"),dine=orderType()==="dine";
let want=sel.value;try{want=localStorage.sdPm||want}catch(e){}
sel.replaceChildren(...list.map(p=>{const o=el("option",p.label);o.value=p.id;return o}));
if(list.some(p=>p.id===want))sel.value=want;
const p=curPay(),upi=!!(p&&p.upi);
$("payinfo").hidden=!p;
$("pms").textContent=p?p.info:"";
let line=$("packline");if(!line){line=el("p");line.id="packline";$("cart").after(line)}
line.hidden=true;$("bsub").textContent=`₹${total()}`;$("bpack").hidden=!packCharge();$("bpv").textContent=`₹${packCharge()}`;$("btot").textContent=`₹${total()+packCharge()}`;
if(!$("send").disabled)$("send").textContent=(sentNo?`Update order ${sentNo}`:!dine&&upi?"Pay":"Place order")+` · ₹${total()+packCharge()}`}
async function saveOrder(order){
if(order.table==="Delivery"&&CFG.rangeKm){const p=await new Promise(r=>navigator.geolocation?navigator.geolocation.getCurrentPosition(x=>r(x.coords),()=>r(null),{enableHighAccuracy:true,timeout:10000}):r(null));if(p)order={...order,lat:p.latitude,lng:p.longitude}}
try{const c=new AbortController();setTimeout(()=>c.abort(),10000);
return await(await fetch(ORDER_URL,{method:"POST",keepalive:true,body:JSON.stringify(order),signal:c.signal})).json()}catch(e){return null}}
const newKey=()=>orderKey=orderKey||Date.now().toString(36)+Math.random().toString(36).slice(2,10);
// is phone ki pehchaan, taaki ek phone se baar-baar order na aaye
const DEVICE=(()=>{let id="";try{id=localStorage.getItem("sdDevice")||""}catch(e){}
if(!id){id=Date.now().toString(36)+Math.random().toString(36).slice(2,12);try{localStorage.setItem("sdDevice",id)}catch(e){}}
return id})();
function isOpen(){return true} // time ab server check karta haireturn SD.isOpen(!$("dl").hidden&&$("dlv").checked&&SD.delivery())} // order 24 ghante
const CLOSED_MSG="Abhi order band hai. Thodi der baad try karein ya counter par batayein.";
$("send").onclick=async()=>{
if(!isOpen()){$("err").textContent=CLOSED_MSG;return}
const name=$("nm").value.trim(),table=$("tb").value.trim(),note=[curPay()?curPay().label:"",$("note").value.trim()].filter(Boolean).join(" · "),parcel=$("parcel").checked,dlv=SD.delivery()&&!$("dl").hidden&&$("dlv").checked;
const bad=!cart.size?["Add at least one dish."]:!name?["Enter your name.",$("nm")]:!parcel&&!dlv&&!/^([1-9]|1\d|20)$/.test(table)?["Enter a table number from 1 to 20.",$("tb")]:null;
const mobile=$("mb").value.trim();if(!bad&&(parcel||mobile)&&!/^\d{10}$/.test(mobile)){$("err").textContent="Enter a 10 digit mobile number.";$("mb").focus();return}
$("err").textContent=bad?bad[0]:"";
if(bad){if(bad[1])bad[1].focus();return}
if(dlv){const e=deliveryError(mobile);if(e){$("err").textContent=e[0];if(e[1])e[1].focus();return}}
const snap=[...cart],sig=JSON.stringify([snap,parcel||dlv?"":table,parcel,name,note,mobile,dlv?$("addr").value.trim():""]);
if(!saved||sig!==sentSig){
const order={key:newKey(),table:dlv?"Delivery":parcel?"Parcel":table,pay:curPay()?curPay().id:"",address:dlv?$("addr").value.trim():"",name,note,mobile,items:snap.map(([k,q])=>({k,q}))};
const code=$("oc").value.trim();
$("send").disabled=true;$("send").textContent="Please wait…";
remember(sig); // bhejne se PEHLE yaad rakho
const res=await saveOrder({...order,code,device:DEVICE});
$("send").disabled=false;
if(res&&res.locked){await syncOrder();draw();return}
if(!res||!res.ok){ // save nahi hua to WhatsApp nahi khulega
draw();$("done").replaceChildren();
$("err").textContent=res?res.error||"Order not saved. Please tell the counter.":"Could not reach the server. Check your internet and tap again, or tell the counter.";
checkSecurity();
if(res&&res.needCode){$("ocbox").hidden=false;$("oc").focus()}
return}
const first=!sentNo;
if(sentNo&&(sig!==sentSig||res.no!==sentNo))updated=sentNo;
sentNo=res.no;shopTotal=res.total;shopRates=res.rates||{};sentSig=sig;saved=true;remember(sig);track(orderKey,{no:res.no,status:"PENDING"});
if(first&&UPI_ID&&(parcel||dlv)&&curPay()&&curPay().upi)setTimeout(()=>location.href=upiLink(res.no,res.total),2800)}
const no=sentNo;
draw();
$("done").replaceChildren(el("p","Your order has been sent to the counter."));
orderDone(no,()=>placed(no,dlv?"Home delivery":parcel?"Parcel":"Table "+table,shopTotal))};
const table=new URLSearchParams(location.search).get("table")||(location.hash.match(/^#table-(\d+)$/)||[])[1];
if(/^([1-9]|1\d|20)$/.test(table))$("tb").value=table;
if(HOURS){$("hours").textContent="🕒 "+HOURS;$("hours").hidden=false}
$("pl").hidden=!PARCEL;
$("dine").onchange=$("parcel").onchange=()=>dlvView();
$("q").oninput=render;
try{const o=JSON.parse(localStorage.getItem("sdOrder"));if(o&&o.key){orderKey=o.key;sentNo=o.no;sentSig=o.sig;saved=!!o.no&&(!o.trySig||o.trySig===o.sig);shopTotal=o.total;shopRates=o.rates||{};cart=new Map(o.cart);
$("nm").value=o.name;$("note").value=o.note;$("mb").value=o.mobile;$("addr").value=o.addr||"";$("dlv").checked=!!o.dlv;if(o.parcel)$("parcel").checked=true}}catch(e){}
setTimeout(()=>{dlvView();render();draw();showTrack();syncOrder();checkSecurity();pollStatus()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){syncOrder();checkSecurity();pollStatus()}});
// Home delivery
let DELIVERY={on:false},needCode=false;
function applyDelivery(s){DELIVERY=s||{on:false};$("dl").hidden=!DELIVERY.on;if(!DELIVERY.on&&$("dlv").checked)$("dine").checked=true;dlvView()}
function dlvView(){
const on=$("dlv").checked,s=DELIVERY;
$("dbox").hidden=!on;$("tbox").hidden=on||$("parcel").checked;$("ocbox").hidden=!needCode||on;
$("mb").placeholder=on||$("parcel").checked?"Mobile *":"Mobile (optional)";payUI();
const min=[];if(s.minItemsOn)min.push(`${s.minItems} items`);if(s.minAmountOn)min.push(`₹${s.minAmount}`);
$("dmin").textContent=min.length?`Minimum order: ${min.join(" and ")}`:""}
$("dlv").onchange=dlvView;
$("pm").onchange=()=>{try{localStorage.sdPm=$("pm").value}catch(e){}payUI()};
function deliveryError(mobile){
const s=DELIVERY;
if(!mobile)return["Enter your mobile number for delivery.",$("mb")];
if(!$("addr").value.trim())return["Enter your delivery address.",$("addr")];
let n=0,amt=0;for(const[k,q]of cart){n+=q;amt+=PRICE.get(k)*q}
if(s.minItemsOn&&n<s.minItems)return[`Add ${s.minItems-n} more item(s) for home delivery.`];
if(s.minAmountOn&&amt<s.minAmount)return[`Add items worth ₹${s.minAmount-amt} more for home delivery.`]}
// Admin ne Advanced Security chalu ki ho to code wala box dikhao
function checkSecurity(){fetch(ORDER_URL+"?q=security",{cache:"no-store"}).then(r=>r.json()).then(r=>{if(!r.ok)return;needCode=!!r.needCode;applyDelivery(r.delivery);
if(r.off){liveOff=new Set(r.off);for(const k of[...cart.keys()])if(isOff(k))cart.delete(k);special();render();draw()}}).catch(()=>{})}
// Order yaad rakho, taaki page band karke kholne par bhi edit ho sake
function remember(trySig){try{localStorage.setItem("sdOrder",JSON.stringify({key:orderKey,no:sentNo,sig:sentSig,trySig,total:shopTotal,rates:shopRates,cart:[...cart],name:$("nm").value,table:$("tb").value,note:$("note").value,mobile:$("mb").value,addr:$("addr").value,dlv:$("dlv").checked,parcel:$("parcel").checked}))}catch(e){}}
// accept/reject ke baad: purana order band, naya order shuru
// order hone par poori screen wala effect
function orderDone(no,next){const s=el("dialog");s.id="ok";const done=()=>{if(!s.isConnected)return;s.close();s.remove();next()};
s.append(el("div","✓","tick"),el("h2","Order Placed!"),el("p","Aapka order counter par bhej diya gaya hai"),el("div",`#${no}`,"num"));
s.oncancel=e=>e.preventDefault();s.onclick=done;document.body.append(s);s.showModal();setTimeout(done,2500)}
function placed(no,where,amount){
const OWNER_EMAIL="hariomraghuwanshi6790@gmail.com"; // owner ki Gmail yahan likhein
const OWNER_MOBILE="8989900857";
const GOOGLE_REVIEW_URL="https://maps.app.goo.gl/XzrznMg9i14WAg2FA?g_st=ac"; // Google Business ka review link yahan daalein
const ETA=where==="Home delivery"?"Delivery lagbhag 30 minute mein":"Lagbhag 15 minute mein taiyar"; // apna time likhein
if(!$("okx-css")){const s=el("style",`#okx{width:100%;max-width:520px;height:100%;height:100dvh;max-height:100%;max-height:100dvh;margin:auto;padding:0;gap:10px;border:0;border-radius:0;background:#f2f2f2;color:#222;font-family:system-ui,sans-serif}
#okx .top{background:#23963f;color:#fff;text-align:center;padding:14px 16px 20px}
#okx .bar{display:flex;justify-content:space-between;align-items:center}#okx .bar button{background:none;border:0;color:#fff;font-size:1.6rem}#okx .bar i{width:44px}
#okx .title{font-size:1.6rem;font-weight:800;margin:14px 0}
#okx .eta{display:inline-block;background:#ffffff26;border-radius:8px;padding:9px 16px}
#okx .card{background:#fff;padding:4px 16px}
#okx .row{display:flex;gap:14px;align-items:center;padding:14px 0}#okx .row+.row{border-top:1px solid #e5e5e5}
#okx .ico{flex:none;width:46px;height:46px;border-radius:50%;background:#f3f3f3;text-align:center;line-height:46px;font-size:1.4rem}
#okx .txt{min-width:0;overflow-wrap:anywhere}#okx .txt b{display:block}#okx .txt span{display:block;color:#666;font-size:.9rem}
#okx .txt a{display:block;color:#e23744;text-decoration:none;font-weight:600;padding-top:6px}
#okx .wa{margin:0 16px;width:auto}`);s.id="okx-css";document.head.append(s)}
let d=$("okx");if(!d){d=el("dialog");d.id="okx";document.body.append(d)}
const key=orderKey,name=$("nm").value.trim(),mobile=$("mb").value.trim(),address=$("addr").value.trim();
const x=btn("←",()=>d.close());x.setAttribute("aria-label","Back");
const top=el("div","","top"),bar=el("div","","bar"),title=el("div","","title"),eta=el("div","","eta");
bar.append(x,el("span","Sharma Dairy"),el("i"));title.setAttribute("aria-live","polite");top.append(bar,title,eta);
const row=(icon,head,line,...links)=>{const r=el("div","","row"),t=el("div","","txt");t.append(el("b",head));if(line)t.append(el("span",line));t.append(...links);r.append(el("div",icon,"ico"),t);return r};
const link=(text,href)=>{const a=el("a",text);a.href=href;if(href.startsWith("http")){a.target="_blank";a.rel="noopener"}return a};
const card=(...r)=>{const c=el("div","","card");c.append(...r);return c};
const info=card(row("👤",[name,mobile].filter(Boolean).join(", "),`Order #${no} · ${where} · ₹${amount}`));
if(where==="Home delivery")info.append(row("🏠","Delivery address",address));
const help=[link(`📞 ${OWNER_MOBILE}`,`tel:+91${OWNER_MOBILE}`)];
if(OWNER_EMAIL)help.push(link(`✉️ ${OWNER_EMAIL}`,`mailto:${OWNER_EMAIL}?subject=Order ${no}`));
const pay=el("a",`Pay ₹${amount} by UPI`,"wa");pay.href=upiLink(no,amount);
const canUpi=PAYS.some(p=>p.upi&&p[where==="Home delivery"?"del":where==="Parcel"?"par":"dine"]);
const scan=el("div");scan.style.textAlign="center";
if(UPI_ID){const i=el("img");i.alt="UPI QR";i.style.cssText="max-width:240px;width:100%";scan.append(el("p",`Scan karke ₹${amount} pay karein`),i);const draw=()=>{const q=qrcode(0,"M");q.addData(upiLink(no,amount));q.make();i.src=q.createDataURL(6,24)};if(window.qrcode)draw();else{const s=el("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";s.onload=draw;document.head.append(s)}}
d.replaceChildren(top,info,pay,scan,card(row("🙏","Do you like our services?","Google par humein review dein.",link("Google par review karein ▸",GOOGLE_REVIEW_URL))));
const TITLES={PENDING:"Waiting for restaurant",ACCEPTED:"Preparing the order",COMPLETED:"Your order is ready!",REJECTED:"Order rejected"};
const update=()=>{const t=tracked.find(o=>o.key===key),st=t?t.status:"CLOSED";
title.textContent=TITLES[st]||"Order closed";
eta.textContent="🕒 "+ETA;eta.hidden=st!=="PENDING"&&st!=="ACCEPTED";
pay.hidden=!canUpi||!STEPS.includes(st);scan.hidden=pay.hidden};
update();clearInterval(window.okTimer);window.okTimer=setInterval(update,2000);
if(!d.open)d.showModal();d.scrollTop=0;
try{navigator.vibrate&&navigator.vibrate([100,60,200])}catch(e){}
if(audio)[660,880,1320].forEach((f,i)=>{const o=audio.createOscillator(),t=audio.currentTime+i*.14;o.frequency.value=f;o.connect(audio.destination);o.start(t);o.stop(t+.13)})}
function finishOrder(status){
let sent=[];try{sent=JSON.parse(sentSig)[0]}catch(e){}
for(const[k,q]of sent){const extra=(cart.get(k)||0)-q;if(status!=="NONE"&&extra>0)cart.set(k,extra);else cart.delete(k)}
const no=sentNo;sentNo=sentSig=orderKey="";updated=saved=false;$("note").value="";$("done").replaceChildren();
try{localStorage.removeItem("sdOrder")}catch(e){}
render();draw();
if(status!=="NONE"){$("toast").textContent=`Order ${no} ${status==="CANCELED"?"canceled":status==="REJECTED"?"rejected":"accepted"}`;$("toast").className="show";clearTimeout(window.tt);window.tt=setTimeout(()=>$("toast").className="",3000)}
$("err").textContent=status==="NONE"?"":status==="CANCELED"?`Order ${no} is canceled. You can place a new order.`:status==="REJECTED"?`Order ${no} was rejected. You can place a new order.`:`Order ${no} has been accepted. Add items to place a new order.`}
// Order status: accept hone ke baad bhi dikhta rahe, isliye alag list
const STEPS=["PENDING","ACCEPTED","COMPLETED"],STEP_NAMES=["Pending","Preparing","Ready"];
const STATUS_TEXT={PENDING:"Waiting for the restaurant to accept.",ACCEPTED:"Order accepted. Your food is being prepared.",COMPLETED:"Your order is ready!"};
let audio;
addEventListener("pointerdown",()=>{try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}});
function ring(){
try{navigator.vibrate&&navigator.vibrate([400,200,400,200,400])}catch(e){}
if(!audio)return;
for(let i=0;i<6;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.45;
o.frequency.value=i%2?1175:880;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);
o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.4)}}
let tracked=[];try{tracked=JSON.parse(localStorage.getItem("sdTrack"))||[]}catch(e){}
function saveTrack(){try{localStorage.setItem("sdTrack",JSON.stringify(tracked))}catch(e){}showTrack()}
function untrack(key){tracked=tracked.filter(t=>t.key!==key);saveTrack()}
function track(key,r){
if(r.status==="NONE"||r.canceled)return untrack(key);
let t=tracked.find(x=>x.key===key);
if(!t)tracked.push(t={key});
if(r.status==="COMPLETED"&&t.status&&t.status!=="COMPLETED")ring();
t.no=r.no;t.status=r.status;t.reason=r.reason||"";
if(r.status==="COMPLETED")t.readyAt=t.readyAt||Date.now();else delete t.readyAt;
saveTrack()}
function showTrack(){
for(const id of["track","trkList"])$(id).replaceChildren(...tracked.map(t=>{
const box=el("div","","tr"),head=el("div","","th"),at=STEPS.indexOf(t.status);
head.append(el("span",t.status==="REJECTED"?`Order ${t.no} was rejected`:`Order ${t.no}`));
if(t.status==="REJECTED"||t.status==="COMPLETED"){const x=btn("✕",()=>untrack(t.key));x.setAttribute("aria-label",`Hide order ${t.no}`);head.append(x)}
box.append(head);
box.append(el("div",t.status==="REJECTED"?(t.reason?`Reason: ${t.reason}. `:"")+"Please ask at the counter.":STATUS_TEXT[t.status]||"","msg"));
if(at>=0){const s=el("div","","steps");s.append(...STEP_NAMES.map((n,i)=>el("span",n,i===at?"now":i<at?"done":"")));box.append(s)}
return box}))}
let polling=false;
async function pollStatus(){
if(polling||$("send").disabled)return;
polling=true;
// Ready hue 30 minute ho gaye to hata do
tracked=tracked.filter(t=>!t.readyAt||Date.now()-t.readyAt<18e5);saveTrack();
for(const t of[...tracked]){
if(t.status==="REJECTED")continue;
if(t.key===orderKey){await syncOrder();continue}
if(t.q){const a=await saveOrder({track:true,...t.q});
if(a&&a.ok&&tracked.some(x=>x.key===t.key)){const o=a.orders.find(x=>x.no===t.q.no&&x.date===t.date);if(o)track(t.key,o);else untrack(t.key)}continue}
const r=await saveOrder({check:true,key:t.key,device:DEVICE});
if(r&&r.ok&&r.status&&tracked.some(x=>x.key===t.key))track(t.key,r)}
polling=false}
setInterval(pollStatus,10000);
$("trkOpen").onclick=e=>{e.preventDefault();$("trkErr").textContent="";showTrack();$("trk").showModal();pollStatus()};
$("trkClose").onclick=()=>$("trk").close();
$("trkGo").onclick=async()=>{
const no=$("trkNo").value.trim(),who=$("trkWho").value.trim();
if(!who||(!no&&!/^\d{10}$/.test(who))){$("trkErr").textContent="Enter your mobile number, or order number with your name.";return}
$("trkGo").disabled=true;$("trkErr").textContent="Checking…";
const r=await saveOrder({track:true,no,who});
$("trkGo").disabled=false;
if(!r||!r.ok){$("trkErr").textContent=r&&r.error||"Could not reach the server.";return}
if(!r.orders.length){$("trkErr").textContent="No order found for today.";return}
for(const o of r.orders){
if(tracked.some(t=>t.no===o.no&&!t.q))continue;
const key=`t-${o.date}-${o.no}`;track(key,o);
const t=tracked.find(x=>x.key===key);if(t){t.q={no:o.no,who};t.date=o.date;saveTrack()}}
$("trkErr").textContent=""};
async function syncOrder(){
if(!orderKey)return;
const key=orderKey,r=await saveOrder({check:true,key,device:DEVICE});
if(!r||!r.ok||!r.status||key!==orderKey)return;
if(r.status!=="NONE")track(key,r);else untrack(key);
if(!sentNo){ // bheja tha par jawab phone tak nahi pahuncha
if(r.status==="NONE")return;
let t="";try{t=JSON.parse(localStorage.getItem("sdOrder")).trySig}catch(e){}
sentNo=r.no;shopTotal=r.total;sentSig=sentSig||t||"";saved=false;draw()}
if(r.status!=="PENDING")finishOrder(r.canceled?"CANCELED":r.status)}
$("cancel").onclick=async()=>{
if(!sentNo||!confirm(`Cancel order ${sentNo}?`))return;
$("cancel").disabled=$("send").disabled=true;$("cancel").textContent="Please wait…";
const key=orderKey,res=await saveOrder({cancel:true,key,device:DEVICE});
$("cancel").disabled=$("send").disabled=false;
if(key!==orderKey)return;
if(res&&res.ok){untrack(key);reserved="";reserving=null;finishOrder("CANCELED");return}
if(res&&res.locked)await syncOrder();
draw();$("err").textContent=res?res.error||"Order not canceled. Please tell the counter.":"Could not reach the server. Check your internet and tap again, or tell the counter."};
$("open").onclick=async()=>{
const had=sentNo;await syncOrder();
if(had&&!sentNo&&!cart.size&&!tracked.length)return;
if(!cart.size&&!sentNo&&!tracked.length){$("toast").textContent="Add at least one dish to place order";$("toast").className="show";clearTimeout(window.tt);window.tt=setTimeout(()=>$("toast").className="",2000);return}
draw();$("err").textContent=isOpen()?"":CLOSED_MSG;$("dlg").showModal();checkSecurity();
if(sentNo)$("err").textContent=`Order ${sentNo} is waiting to be accepted. You can edit it until then.`};
$("pick").onclick=()=>$("dlg").close(); // wapas menu par
$("close").onclick=()=>$("dlg").close();
$("new").onclick=()=>{cart.clear();sentNo=sentSig=orderKey=reserved="";reserving=null;updated=saved=false;$("note").value="";$("mb").value="";$("err").textContent="";$("done").replaceChildren();render();draw();$("dlg").close()};
$("special").onclick=()=>change("Sharma's Spl. Dosa",1);
const shots=Object.entries(PICS).map(([c,u])=>{const i=el("img");i.src=u;if(c==="Cold Drinks")i.style.objectPosition="center 15%";i.alt="";$("slides").append(i);return i});
let at=0;shots[0].className="on";
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)setInterval(()=>{shots[at].className="";at=(at+1)%shots.length;shots[at].className="on"},2500);

// quantity number ka vertical flip
const qtys=()=>[...document.querySelectorAll(".item .step b")].map(b=>{const i=b.closest(".item");return[!!i.closest("#cart")+"|"+i.querySelector(".nm,.vinfo").textContent+"|"+[...i.querySelectorAll(".step b")].indexOf(b),b]});
document.addEventListener("click",e=>{
if(!e.target.closest(".step,.add"))return;
const old=new Map(qtys().map(([k,b])=>[k,b.textContent]));
setTimeout(()=>qtys().forEach(([k,b])=>{if(old.get(k)!==b.textContent)b.animate([{transform:"perspective(200px) rotateX(-90deg)",opacity:0},{transform:"perspective(200px) rotateX(0)",opacity:1}],{duration:300,easing:"ease-out"})}),0)},true);

// ---- Google Sheet se menu (admin panel) ----
function parseCSV(t){const out=[[]];let v="",q=false;
for(let i=0;i<t.length;i++){const c=t[i];
if(q){if(c!=='"')v+=c;else if(t[i+1]==='"'){v+='"';i++}else q=false}
else if(c==='"')q=true;else if(c===","){out.at(-1).push(v);v=""}
else if(c==="\n"){out.at(-1).push(v);v="";out.push([])}else if(c!=="\r")v+=c}
out.at(-1).push(v);return out}
function useSheet(text){
const menu={};sheetOff.clear();
for(const r of parseCSV(text).slice(1)){
const[c,n,h,f,half,av]=r.map(x=>(x||"").replace(/[|\n]/g," ").trim());
if(!n||!(+f>0))continue;
if(/^(no|n|nahi)$/i.test(av||""))sheetOff.add(n);
(menu[c]||=[]).push([n,h||"",+f,+half>0?+half:""].join("|"))}
if(!Object.keys(menu).length)return; // khaali/galat sheet: purana menu hi dikhega
sheetLoaded=true;
for(const k in DATA)delete DATA[k];
for(const k of Object.keys(menu).sort((a,b)=>!!a-!!b))DATA[k]=menu[k].join("\n");
PRICE.clear();fillPrices();
for(const k of[...cart.keys()])if(!PRICE.has(k)||isOff(k))cart.delete(k);
if(cat!=="All"&&!DATA[cat])cat="All";
special();chips();render();draw()}
function special(){
const n="Sharma's Spl. Dosa",p=PRICE.get(n),box=document.querySelector(".promo");
box.hidden=!p||isOff(n);if(p)box.querySelector("div").lastChild.textContent=`${n}, ₹${p}`}
if(SHEET_URL)fetch(SHEET_URL,{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(useSheet).catch(()=>{});
chips();render();draw();
fetch(ORDER_URL,{method:"POST",body:JSON.stringify({sd:"images"})}).then(r=>r.json()).then(r=>{
if(!r.ok||!r.images)return;IMG=r.images;try{localStorage.setItem("sdImg",JSON.stringify(IMG))}catch(e){}
useImages();chips();render()}).catch(()=>{});
// ---- Extra features ----
(()=>{
const WAIT_MIN=15;    // order accept hone ke baad andazan minute

// Header chhota + bestseller style
document.head.append(el("style",".logo{width:130px}.slides{height:140px;max-width:300px}header{padding:12px}.item .best{color:#c1121f;font-weight:700}"));

// Purana "canceled" message hatao
const clearErr=()=>$("err").textContent="";
const oldChange=change;
change=(k,d)=>{clearErr();oldChange(k,d)};
$("dlg").addEventListener("close",clearErr);

// Naam, mobile, address yaad rakho
const IDS=["nm","mb","addr"];
let me={};try{me=JSON.parse(localStorage.getItem("sdMe"))||{}}catch(e){}
const fill=()=>IDS.forEach(i=>{if(!$(i).value)$(i).value=me[i]||""});
IDS.forEach(i=>$(i).addEventListener("input",()=>{me[i]=$(i).value;try{localStorage.setItem("sdMe",JSON.stringify(me))}catch(e){}}));
$("new").addEventListener("click",fill);
fill();

// Bestseller tag
const tag=()=>$("menu").querySelectorAll(".item>.nm").forEach(d=>{
if(!d.querySelector(".best")&&BEST.includes(d.firstChild.textContent))d.prepend(el("small","⭐ Bestseller","best"))});
new MutationObserver(tag).observe($("menu"),{childList:true});

// Waiting time
STATUS_TEXT.ACCEPTED=`Order accepted. Lagbhag ${WAIT_MIN} minute mein taiyar hoga.`;

// UPI payment button (UPI_ID bharne par hi dikhega)
const oldTrack=track;
track=(key,r)=>{oldTrack(key,r);const t=tracked.find(x=>x.key===key);
const amt=r.total||(key===orderKey?shopTotal:0);
if(t&&amt&&t.total!==amt){t.total=amt;saveTrack()}};
const oldShow=showTrack;
showTrack=()=>{oldShow();if(!UPI_ID)return;
tracked.forEach((t,i)=>{
if(!t.total||!STEPS.includes(t.status))return;
const a=el("a",`Pay ₹${t.total} by UPI`,"wa");
a.href=upiLink(t.no,t.total);
$("track").children[i].append(a);$("trkList").children[i].append(a.cloneNode(true))})};

tag();showTrack();
})();

// ---- Veg switch aur voice search ----
for(const[id,other]of[["veg","nonveg"],["nonveg","veg"],["best"],["lo","hi"],["hi","lo"]])$(id).onclick=()=>{const b=$(id),a=b.hasAttribute("aria-checked")?"aria-checked":"aria-pressed",v=b.getAttribute(a)!=="true";b.setAttribute(a,v);if(v&&other)$(other).setAttribute(a,"false");render()};
(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR)return;
const mic=$("mic");let rec=null;mic.hidden=false;
mic.onclick=()=>{
if(rec){rec.stop();return}
rec=new SR();rec.lang="en-IN";
rec.onresult=e=>{$("q").value=e.results[0][0].transcript.replace(/[.?!।]+$/,"");$("q").dispatchEvent(new Event("input"))};
rec.onerror=e=>{if(e.error==="not-allowed"){$("toast").textContent="Mic ki permission allow karein";$("toast").className="show";setTimeout(()=>$("toast").className="",2000)}};
rec.onend=()=>{rec=null;mic.classList.remove("on")};
mic.classList.add("on");rec.start()};
})();
