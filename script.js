const fa=n=>Number(n).toLocaleString("fa-IR");
const $=id=>document.getElementById(id);
const pct=p=>Math.round((p.old-p.price)/p.old*100);
const pic=(p,i=0)=>p.imgs&&p.imgs[i]?`<img src="${p.imgs[i]}" alt="${p.name}">`:p.e;
const catOf=id=>CATS.find(c=>c.id===id);

/* یکسان‌سازی متن برای جستجو (ی/ک عربی، فاصله مجازی، اعداد فارسی و عربی) */
const norm=s=>String(s)
  .replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\u200f]/g,"")
  .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
  .replace(/\s+/g," ").trim().toLowerCase();
const match=(p,t)=>{
  const c=catOf(p.cat);
  const hay=norm(p.name+" "+(c?c.n:"")+" "+(p.brand||""));
  return norm(t).split(" ").every(w=>hay.includes(w));
};

let cart={},cat="all",term="",cur={p:null,ci:0,im:0},keep=false,lastList="#shop";
try{cart=JSON.parse(localStorage.getItem("cart2")||"{}")||{}}catch(e){cart={}}
function save(){try{localStorage.setItem("cart2",JSON.stringify(cart))}catch(e){}}

/* ---------- منوی بالا ---------- */
const ORDER=["fridge","washer","tv","dishwasher","cooking","vacuum","coffee","iron","hair","chopper","grinder","cookware"];
const MC=[...ORDER.map(catOf).filter(Boolean),...CATS.filter(c=>!ORDER.includes(c.id))];
function renderMenu(active){
  const items=[["#home","🏠 خانه"],["#shop","همه محصولات"],...MC.map(c=>["#c-"+c.id,c.e+" "+c.n])];
  $("menu").innerHTML=items.map(i=>`<a href="${i[0]}" class="${i[0]===active?"on":""}">${i[1]}</a>`).join("");
  const a=$("menu").querySelector(".on");
  if(a)a.scrollIntoView({inline:"center",block:"nearest",behavior:"auto"});
}

/* ---------- صفحه محصولات ---------- */
function renderShop(){
  const cc=catOf(cat);
  const list=PRODUCTS.filter(p=>term?match(p,term):(cat==="all"||p.cat===cat));
  $("stitle").textContent=term?"نتایج جستجو برای «"+term+"»":(cc?cc.n:"همه محصولات");
  $("scount").textContent=fa(list.length)+" محصول";
  $("fbar").innerHTML=(term||cc)?'<button class="clr">نمایش همه محصولات</button>':"";
  $("cats").hidden=!!term;
  $("cats").innerHTML=CATS.map(c=>`
    <a class="tile${c.id===cat?" on":""}" href="#c-${c.id}">
      <span class="tile-pic">${c.img?`<img src="${c.img}" alt="${c.n}">`:c.e}</span>
      <span class="tile-n">${c.n}</span>
    </a>`).join("");
  document.title=(term?"جستجو":(cc?cc.n:"محصولات"))+" | znxes";
  $("grid").innerHTML=list.length?list.map(p=>`
    <div class="card"><a class="pic" href="#p${p.id}">${pic(p)}</a><div class="info">
      <span class="off">${fa(pct(p))}٪ تخفیف</span>
      <h3><a href="#p${p.id}">${p.name}</a></h3>
      <div class="old">${fa(p.old)} تومان</div>
      <div class="price">${fa(p.price)} تومان</div>
      <button class="add" data-id="${p.id}">افزودن به سبد</button>
    </div></div>`).join("")
  :'<div class="empty">محصولی پیدا نشد.</div>';
  setTimeout(reveal,0);
}

/* ---------- جستجو ---------- */
function hideSug(){$("sug").hidden=true}
function showSug(){
  const box=$("sug");
  if(!term){hideSug();return}
  const r=PRODUCTS.filter(p=>match(p,term));
  box.innerHTML=r.length
    ?r.slice(0,6).map(p=>`<a href="#p${p.id}"><span>${p.e}</span><b>${p.name}</b><em>${fa(p.price)} تومان</em></a>`).join("")
      +`<button data-all="1">${r.length>6?"مشاهده همه "+fa(r.length)+" نتیجه":"مشاهده در صفحه محصولات"}</button>`
    :'<div class="none">محصولی پیدا نشد</div>';
  box.hidden=false;
}
function go(h){if(location.hash===h)route();else location.hash=h}
function openShop(){
  hideSug();keep=true;
  const h=(location.hash==="#shop"||location.hash.startsWith("#c-"))?location.hash:"#shop";
  go(h);
}
$("q").oninput=e=>{term=e.target.value.trim();showSug();if(!$("shop").hidden)renderShop()};
$("q").onfocus=showSug;
$("q").onkeydown=e=>{
  if(e.key==="Enter"){e.preventDefault();openShop()}
  if(e.key==="Escape")hideSug();
};
$("sug").onclick=e=>{if(e.target.closest("[data-all]"))openShop()};
document.addEventListener("click",e=>{if(!e.target.closest(".searchwrap"))hideSug()});
$("fbar").onclick=e=>{
  if(e.target.closest("button")){term="";$("q").value="";go("#shop")}
};

/* ---------- صفحه یک محصول ---------- */
function renderDetail(){
  const p=cur.p,c=p.colors[cur.ci];
  const cn=catOf(p.cat);
  const meta=[cn?`دسته: ${cn.n}`:"",p.brand?`برند: ${p.brand}`:"",p.votes?`⭐ ${fa(p.rate)} (${fa(p.votes)} نظر)`:""].filter(Boolean).join(" • ");
  const thumbs=p.imgs.length>1
    ?`<div class="thumbs">${p.imgs.map((_,i)=>`<button class="${i===cur.im?"on":""}" data-im="${i}"><img src="${p.imgs[i]}" alt=""></button>`).join("")}</div>`:"";
  $("detail").innerHTML=`
  <a class="back" href="${lastList}">→ بازگشت به فروشگاه</a>
  <div class="pd">
    <div class="pd-gal"><div class="pd-main">${pic(p,cur.im)}</div>${thumbs}</div>
    <div class="pd-info">
      <h1>${p.name}</h1>
      <div class="meta">${meta}</div>
      <div class="lbl">رنگ: <b>${c.n}</b></div>
      <div class="colors">${p.colors.map((x,i)=>`<button class="sw${i===cur.ci?" on":""}" data-ci="${i}" style="background:${x.c}" aria-label="${x.n}"></button>`).join("")}</div>
      <h3>ویژگی‌ها</h3>
      <div class="feats">${p.feats.map(f=>`<div class="ft"><small>${f[0]}</small><b>${f[1]}</b></div>`).join("")}</div>
      <p class="desc">${p.desc}</p>
    </div>
    <div class="buy-box">
      <div>فروشنده: <b>znxes</b></div>
      <div class="guar">🛡️ ضمانت اصالت و سلامت فیزیکی کالا</div>
      <div class="guar">🚚 ارسال ۳ تا ۷ روز کاری</div>
      ${p.stock<=5?`<div class="low">تنها ${fa(p.stock)} عدد در انبار باقی مانده</div>`:""}
      <div class="pr"><span class="off">${fa(pct(p))}٪</span><span class="old">${fa(p.old)}</span></div>
      <div class="price big">${fa(p.price)} <small>تومان</small></div>
      <button class="add-big" data-add="1">افزودن به سبد خرید</button>
    </div>
  </div>
  <h2>مشخصات فنی</h2>
  <table class="spec">${p.feats.map(f=>`<tr><th>${f[0]}</th><td>${f[1]}</td></tr>`).join("")}</table>`;
}
function showDetail(id){
  const p=PRODUCTS.find(x=>x.id===id);
  if(!p){location.hash="#shop";return false}
  cur={p,ci:0,im:0};
  document.title=p.name+" | znxes";
  renderDetail();
  return true;
}
$("detail").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.ci!==undefined){cur.ci=+b.dataset.ci;renderDetail()}
  else if(b.dataset.im!==undefined){cur.im=+b.dataset.im;renderDetail()}
  else if(b.dataset.add){addToCart(cur.p.id,cur.ci)}
};

/* ---------- مسیریابی ----------
   #home صفحه اول | #shop همه محصولات | #c-fridge یک دسته | #p3 یک محصول */
function route(){
  if(!keep){term="";$("q").value=""}
  keep=false;hideSug();
  const h=location.hash||"#home";
  if(h==="#products"){location.hash="#shop";return}
  const mp=h.match(/^#p(\d+)$/),mc=h.match(/^#c-(.+)$/);
  let view="home",active="#home";
  if(mp)view="detail";
  else if(h==="#shop"||mc){
    if(mc&&!catOf(mc[1])){location.hash="#shop";return}
    view="shop";cat=mc?mc[1]:"all";active=mc?h:"#shop";
  }
  if(view==="detail"){
    if(!showDetail(+mp[1]))return;
    active="#c-"+cur.p.cat;
  }
  if(view==="shop"){lastList=h;renderShop()}
  if(view==="home")document.title="znxes | دراپ‌شیپینگ";
  $("home").hidden=view!=="home";
  $("shop").hidden=view!=="shop";
  $("detail").hidden=view!=="detail";
  renderMenu(active);
  window.scrollTo({top:0,behavior:"auto"});
}
addEventListener("hashchange",route);

/* دکمه‌هایی که تا یک بخش اسکرول می‌کنند */
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-scroll]");
  if(b){const t=$(b.dataset.scroll);if(t)t.scrollIntoView({behavior:"smooth"})}
});
document.querySelector(".logo").addEventListener("click",()=>{
  if(!location.hash||location.hash==="#home")window.scrollTo({top:0,behavior:"smooth"});
});

/* ---------- سبد خرید ---------- */
function addToCart(id,ci){
  const k=id+":"+ci;
  cart[k]=(cart[k]||0)+1;
  save();renderCart();toast("به سبد اضافه شد");
}
function renderCart(){
  const keys=Object.keys(cart).filter(k=>cart[k]>0);
  let sum=0,count=0,html="";
  keys.forEach(k=>{
    const [id,ci]=k.split(":");
    const p=PRODUCTS.find(x=>x.id==id);
    if(!p)return;
    const c=p.colors[ci||0]||p.colors[0];
    sum+=p.price*cart[k];count+=cart[k];
    html+=`<div class="row"><span class="e">${p.e}</span>
      <div class="n">${p.name}<br><small>رنگ: ${c.n}</small><br><span class="price">${fa(p.price*cart[k])} تومان</span></div>
      <div class="q"><button data-m="${k}">−</button><span>${fa(cart[k])}</span><button data-p="${k}">+</button></div></div>`;
  });
  $("items").innerHTML=html||'<div class="empty">سبد خرید خالی است.</div>';
  $("sum").textContent=fa(sum)+" تومان";
  $("cnt").textContent=fa(count);
}
function toggle(on){
  $("drawer").classList.toggle("on",on);
  $("shade").classList.toggle("on",on);
}
function toast(t){
  const el=$("toast");el.textContent=t;el.classList.add("on");
  setTimeout(()=>el.classList.remove("on"),1400);
}

/* ---------- رویدادها ---------- */
$("grid").onclick=e=>{
  const id=e.target.dataset.id;
  if(id)addToCart(+id,0);
};
$("items").onclick=e=>{
  const p=e.target.dataset.p,m=e.target.dataset.m;
  if(p)cart[p]++;
  if(m){cart[m]--;if(cart[m]<=0)delete cart[m]}
  if(p||m){save();renderCart()}
};
$("open").onclick=()=>toggle(true);
$("close").onclick=$("shade").onclick=()=>toggle(false);
$("buy").onclick=()=>{
  if(!Object.keys(cart).length){toast("سبد خرید خالی است");return}
  cart={};save();renderCart();toggle(false);toast("سفارش شما ثبت شد ✓");
};

/* ---------- ورود تدریجی کارت‌ها و بخش‌ها هنگام اسکرول ---------- */
const io="IntersectionObserver" in window
  ?new IntersectionObserver(es=>{es.forEach(en=>{
      if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}
    })},{threshold:.1})
  :null;
function reveal(){
  document.querySelectorAll(".card:not(.in),.rv:not(.in)").forEach((c,i)=>{
    c.style.transitionDelay=(i%4)*90+"ms";
    io?io.observe(c):c.classList.add("in");
  });
}

/* ---------- موج پس‌زمینه ---------- */
const WAVE="M0 100Q100 40 200 100T400 100T600 100T800 100T1000 100T1200 100T1400 100T1600 100V200H0Z";
const cfg=[["#0f2b7a",.35,"100%"],["#0c2266",.5,"72%"],["#081a4d",.75,"46%"]];
$("waves").innerHTML=cfg.map(c=>
  `<svg viewBox="0 0 1600 200" preserveAspectRatio="none" style="height:${c[2]}"><path d="${WAVE}" fill="${c[0]}" fill-opacity="${c[1]}"/></svg>`
).join("");

const L=[...document.querySelectorAll(".waves svg")],sp=[.35,.6,.9],off=[0,0,0];
let lastY=window.scrollY;
const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function draw(){
  L.forEach((s,i)=>{
    const per=s.clientWidth/4;
    s.style.transform=`translateX(${-(((off[i]%per)+per)%per)}px)`;
  });
}
addEventListener("scroll",()=>{
  const y=window.scrollY,d=y-lastY;lastY=y;
  off.forEach((_,i)=>off[i]+=d*(i+1)*.8);
  draw();
},{passive:true});
(function loop(){
  if(still)return;
  off.forEach((_,i)=>off[i]+=sp[i]*.5);
  draw();
  requestAnimationFrame(loop);
})();

/* ---------- نوار متحرک ---------- */
const tk=["🚚 ارسال سریع","🔒 پرداخت امن","↩️ بازگشت کالا","⭐ ضمانت اصالت","🎁 تخفیف ویژه"];
$("tk").innerHTML=[...tk,...tk,...tk,...tk,...tk,...tk].map(x=>`<span>${x}</span>`).join("");

/* ---------- نور دنبال موس روی کل سایت ---------- */
const GL=".card,.perk,.pd>div,.tile-pic,.gl";
document.addEventListener("pointermove",e=>{
  const st=document.documentElement.style;
  st.setProperty("--sx",e.clientX+"px");
  st.setProperty("--sy",e.clientY+"px");
  const g=e.target.closest&&e.target.closest(GL);
  if(g){
    const b=g.getBoundingClientRect();
    g.style.setProperty("--mx",e.clientX-b.left+"px");
    g.style.setProperty("--my",e.clientY-b.top+"px");
  }
});

/* ---------- انیمیشن ورود ---------- */
(function(){
  const it=$("intro"),done=()=>document.body.classList.add("ready");
  if(!it||still){if(it)it.classList.add("skip");done();return}
  const t=setTimeout(done,2700);
  it.onclick=()=>{clearTimeout(t);it.classList.add("skip");done()};
})();

/* ---------- شروع ---------- */
renderCart();draw();route();reveal();
