// ---- Animations & micro-interactions (menu-app.js ke baad load karein) ----
(()=>{
document.head.append(el("style",`
#ftabs{display:flex;gap:4px;overflow-x:auto;position:relative;padding-top:8px;scrollbar-width:none}
#ftabs button{flex:none;position:relative;z-index:1;border:0;background:none;padding:7px 14px;font:600 .85rem system-ui;color:#444;transition:color .2s}
#ftabs button.on{color:#fff}#fpill{position:absolute;left:0;top:8px;bottom:0;border-radius:30px;background:#118a50;transition:transform .3s cubic-bezier(.34,1.45,.5,1),width .3s}
#menu{transition:opacity .2s}#menuBox{display:grid}#menuBox>*{grid-area:1/1;min-width:0}
#fsk{display:grid;gap:14px;align-content:start;transition:opacity .2s;pointer-events:none}
#fsk i{display:block;background:#e6e8ec;border-radius:6px;height:14px;margin-top:8px;width:75%;animation:fpulse .8s infinite alternate}#fsk i:first-child{aspect-ratio:1;width:100%;height:auto;border-radius:18px}
@keyframes fpulse{to{opacity:.5}}
#menu .item{position:relative}#menu .ph{cursor:pointer}
.fheart{position:absolute;top:8px;right:8px;width:34px;height:34px;padding:4px;border:0;border-radius:50%;background:#fffd}
.fheart rect{transform:translateY(24px);transition:transform .55s ease}.fheart[aria-pressed=true] rect{transform:none}
#fview[open]{display:block;position:fixed;inset:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;margin:0;border:0;border-radius:0;padding:16px;background:#fff;text-align:center;overflow:auto}
#fpic{width:100%;max-width:340px;aspect-ratio:1;object-fit:cover;border-radius:22px;touch-action:none;margin:10px auto;display:block}
#fview button{min-height:44px;border:1px solid #ddd;border-radius:12px;background:#fff;padding:8px 18px;font-weight:700}#fview button.on{border-color:#118a50;background:#e6f6ef}
#fqty{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px calc(50% - 28px);scrollbar-width:none}#fqty button{flex:0 0 56px;padding:0;border-radius:50%;scroll-snap-align:center}
.froll{display:flex;justify-content:center;font:800 1.6rem/32px system-ui;font-variant-numeric:tabular-nums}.froll div{height:32px;overflow:hidden}.froll i{display:block;font-style:normal;transition:transform .4s}.froll b{display:block;height:32px}
.wrap{transition:transform .35s,filter .35s}.stacked .wrap{transform:scale(.92);filter:brightness(.6)}
#dlg[open]{animation:fup .35s ease-out}@keyframes fup{from{transform:translateY(100%)}}
#dlg #send{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background-image:linear-gradient(#0a5c3b,#0a5c3b);background-repeat:no-repeat;background-size:0 100%;transition:flex-basis .3s,border-radius .3s}
#dlg #send.holding{animation:ffill 1s linear forwards}@keyframes ffill{to{background-size:100% 100%}}
#dlg #send.busy,#dlg #send.ok{flex:0 0 56px;height:56px;padding:0;border-radius:50%;color:transparent;position:relative;margin-left:auto}
#send.busy::after{content:"";position:absolute;inset:16px;border:3px solid #fff6;border-top-color:#fff;border-radius:50%;animation:fspin .7s linear infinite}@keyframes fspin{to{transform:rotate(1turn)}}
#send.ok::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:1.6rem}`));
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};

// 7. number roll: sirf badle hue digit ghoomte hain
function roll(box,v){const t="₹"+v;if(box.dataset.len!=t.length){box.dataset.len=t.length;box.innerHTML=[...t].map(c=>/\d/.test(c)?`<div><i>${[..."0123456789"].map(n=>`<b>${n}</b>`).join("")}</i></div>`:`<span>${c}</span>`).join("")}
[...t].forEach((c,i)=>{if(/\d/.test(c))box.children[i].firstChild.style.transform=`translateY(${-32*c}px)`});box.setAttribute("aria-label",t)}

// 1. skeleton, phir 200ms crossfade
const menu=$("menu"),box=el("div");box.id="menuBox";menu.before(box);box.append(menu);
const sk=el("div");sk.id="fsk";sk.innerHTML="<div><i></i><i></i><i></i></div>".repeat(6);sk.style.gridTemplateColumns=getComputedStyle(menu).gridTemplateColumns;box.append(sk);menu.style.opacity=0;
const t0=Date.now(),wait=setInterval(()=>{if(!sheetLoaded&&Date.now()-t0<2500)return;clearInterval(wait);menu.style.opacity=1;sk.style.opacity=0;setTimeout(()=>sk.remove(),220)},100);

// 2. category tabs + ek hi pill
const bar=el("div"),pill=el("i");bar.id="ftabs";pill.id="fpill";$("chips").after(bar);let names="";
function tabs(){const list=["All",...Object.keys(DATA).filter(Boolean)];
if(names!==list.join()){names=list.join();bar.replaceChildren(pill,...list.map(c=>btn(c,()=>{cat=c;$("q").value="";chips();render();tabs()})))}
for(const b of bar.querySelectorAll("button")){const on=b.textContent===cat;b.classList.toggle("on",on);if(on){pill.style.width=b.offsetWidth+"px";pill.style.transform=`translateX(${b.offsetLeft}px)`}}}

// 3. liquid heart (phone mein yaad rehta hai)
let fav=[];try{fav=JSON.parse(localStorage.getItem("sdFav"))||[]}catch(e){}
const nameOf=item=>[...item.querySelector(".nm").childNodes].find(n=>n.nodeType===3).textContent;
function hearts(){menu.querySelectorAll(".item").forEach((item,i)=>{if(item.querySelector(".fheart"))return;const n=nameOf(item),h=btn("",()=>{const on=!fav.includes(n);fav=on?[...fav,n]:fav.filter(x=>x!==n);try{localStorage.setItem("sdFav",JSON.stringify(fav))}catch(e){}h.setAttribute("aria-pressed",on);if(on)setTimeout(()=>h.animate({transform:["scale(1)","scale(1.3)","scale(1)"]},300),500)},"fheart");
h.setAttribute("aria-label","Like "+n);h.setAttribute("aria-pressed",fav.includes(n));const p="M12 21C-6 9 5-3 12 6c7-9 18 3 0 15z";
h.innerHTML=`<svg viewBox="0 0 24 24"><clipPath id="fh${i}"><path d="${p}"/></clipPath><g clip-path="url(#fh${i})"><rect width="24" height="24" fill="#e23744"/></g><path d="${p}" fill="none" stroke="#e23744" stroke-width="2"/></svg>`;item.append(h)})}
new MutationObserver(()=>{hearts();tabs()}).observe(menu,{childList:true});hearts();tabs();

// Favourites list
const fdlg=el("dialog");fdlg.id="favdlg";document.body.append(fdlg);
function favList(){const rowsF=[];
for(const n of fav){const sizes=[["Full",n+" (Full)"],["Half",n+" (Half)"]].filter(([,k])=>PRICE.has(k));if(!sizes.length&&PRICE.has(n))sizes.push(["",n]);if(!sizes.length)continue;
const r=el("div","","item"),acts=el("div");
if(isOff(n))acts.append(el("small","Currently not available"));
else for(const[s,k]of sizes){const b=btn(`${s} ₹${PRICE.get(k)} +${cart.has(k)?` (${cart.get(k)})`:""}`.trim(),()=>{change(k,1);favList()},"add");b.setAttribute("aria-label","Add "+k);acts.append(b," ")}
const x=btn("✕",()=>{fav=fav.filter(f=>f!==n);try{localStorage.setItem("sdFav",JSON.stringify(fav))}catch(e){}
menu.querySelectorAll(".item").forEach(i=>{if(nameOf(i)===n)i.querySelector(".fheart").setAttribute("aria-pressed","false")});favList()});x.setAttribute("aria-label","Remove "+n);
r.append(el("div",n),acts,x);rowsF.push(r)}
fdlg.replaceChildren(el("h2","❤️ Favourites"),...(rowsF.length?rowsF:[el("p","Abhi koi favourite nahi hai. Dish par ❤️ dabayein.")]),btn("Close",()=>fdlg.close(),"add"))}
const fbtn=btn("❤️ Favourites",()=>{favList();fdlg.showModal()});fbtn.style.cssText="border:0;background:none;font:inherit;color:inherit;cursor:pointer";$("trkOpen").before(fbtn);

// 4. shared element, 5. tilt, 6. haptic detents
const view=el("dialog");view.id="fview";document.body.append(view);let moving=false,from;
function fly(a,b,done){const x=a.getBoundingClientRect(),y=b.getBoundingClientRect(),c=a.cloneNode();c.removeAttribute("id");c.style.cssText=`position:fixed;margin:0;left:${x.left}px;top:${x.top}px;width:${x.width}px;height:${x.height}px;object-fit:cover;border-radius:22px;transform-origin:0 0;z-index:9`;
(view.open?view:document.body).append(c);a.style.visibility=b.style.visibility="hidden";moving=true;
c.animate({transform:["none",`translate(${y.left-x.left}px,${y.top-x.top}px) scale(${y.width/x.width},${y.height/x.height})`]},{duration:380,easing:"cubic-bezier(.3,.8,.2,1)",fill:"forwards"}).onfinish=()=>{a.style.visibility=b.style.visibility="";c.remove();moving=false;done&&done()}}
function shut(){if(moving)return;if(from.isConnected)fly($("fpic"),from,()=>view.close());else view.close()}
view.oncancel=e=>{e.preventDefault();shut()};
function open(img,n){from=img;const half=PRICE.has(n+" (Half)");let size=half?"Full":"",q=1;
const key=()=>size?`${n} (${size})`:n,price=el("div","","froll"),pic=el("img"),qty=el("div"),sizes=el("div"),show=()=>roll(price,PRICE.get(key())*q);
pic.id="fpic";pic.src=img.src;pic.alt=n;qty.id="fqty";qty.setAttribute("aria-label","Quantity");
if(half)for(const s of["Full","Half"]){const b=btn(s,()=>{size=s;[...sizes.children].forEach(x=>x.classList.toggle("on",x===b));show()},s===size?"on":"");sizes.append(b," ")}
for(let i=1;i<=10;i++)qty.append(btn(String(i),()=>qty.scrollTo({left:(i-1)*56,behavior:"smooth"}),i===1?"on":""));
qty.onscroll=()=>{const i=Math.max(0,Math.min(9,Math.round(qty.scrollLeft/56)));if(i+1===q)return;q=i+1;buzz();[...qty.children].forEach((x,j)=>x.classList.toggle("on",i===j));show()};
const add=btn("Add to cart",()=>{if(moving)return;change(key(),q);view.close()});if(isOff(n)){add.disabled=true;add.textContent="Currently not available"}
view.replaceChildren(btn("‹ Back",shut),pic,el("h2",n),sizes,qty,price,add);view.showModal();qty.scrollLeft=0;show();fly(img,pic);
let drag,x,t,a=0,v=0,raf;const tilt=()=>pic.style.transform=`rotate(${a}deg)`;
pic.draggable=false;pic.onpointerdown=e=>{cancelAnimationFrame(raf);drag=true;x=e.clientX;t=e.timeStamp;pic.setPointerCapture(e.pointerId)};
pic.onpointermove=e=>{if(!drag)return;const s=(e.clientX-x)/Math.max(8,e.timeStamp-t);a+=(Math.max(-18,Math.min(18,s*16))-a)*.35;x=e.clientX;t=e.timeStamp;tilt()};
pic.onpointerup=pic.onpointercancel=()=>{drag=false;v=0;const step=()=>{v=(v-a*.12)*.82;a+=v;tilt();if(Math.abs(a)+Math.abs(v)>.1)raf=requestAnimationFrame(step);else{a=0;tilt()}};step()}}
menu.addEventListener("click",e=>{const img=e.target.closest("img.ph");if(img&&!moving)open(img,nameOf(img.closest(".item")))});

// 8. stack recede + 7. cart total
const dlg=$("dlg"),wrap=document.querySelector(".wrap"),sum=el("div","","froll");$("cart").after(sum);
new MutationObserver(()=>{wrap.style.transformOrigin=`50% ${scrollY+innerHeight/2}px`;document.body.classList.toggle("stacked",dlg.open)}).observe(dlg,{attributes:true,attributeFilter:["open"]});
const total_=()=>{sum.hidden=!cart.size;roll(sum,total()+packCharge())};
new MutationObserver(total_).observe($("cart"),{childList:true});new MutationObserver(total_).observe($("send"),{childList:true});

// 9. hold to confirm, 10. button se loader se tick
const send=$("send"),place=send.onclick;send.onclick=null;let timer,busy=false;
const hint=el("small","Order bhejne ke liye button 1 second dabaye rakhein");$("paybar").before(hint);
const stop=()=>{clearTimeout(timer);timer=0;send.classList.remove("holding")};
const start=()=>{if(busy||timer||send.disabled)return;send.classList.add("holding");timer=setTimeout(async()=>{stop();busy=true;buzz();
const job=place();if(send.disabled)send.classList.add("busy");try{await job}finally{send.classList.remove("busy");if(!send.classList.contains("ok"))busy=false}},1000)};
const done=orderDone;orderDone=(no,next)=>{send.classList.remove("busy");send.classList.add("ok");setTimeout(()=>{send.classList.remove("ok");busy=false;done(no,next)},700)};
send.onpointerdown=start;send.onpointerup=send.onpointerleave=send.onpointercancel=send.onblur=stop;send.oncontextmenu=e=>e.preventDefault();
send.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)start()}};send.onkeyup=stop;
})();
