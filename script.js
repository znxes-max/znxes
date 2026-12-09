const fa=n=>Number(n).toLocaleString("fa-IR");
const $=id=>document.getElementById(id);
const pct=p=>Math.round((p.old-p.price)/p.old*100);
const pic=(p,i=0)=>p.imgs&&p.imgs[i]?`<img src="${p.imgs[i]}" alt="${p.name}">`:p.e;

let cart={},cat="all",term="",cur={p:null,ci:0,im:0};
try{cart=JSON.parse(localStorage.getItem("cart2")||"{}")||{}}catch(e){cart={}}
function save(){try{localStorage.setItem("cart2",JSON.stringify(cart))}catch(e){}}

/* ---------- دسته‌بندی‌ها ---------- */
function renderCats(){
  $("cats").innerHTML=CATS.map(c=>`
    <button class="tile${c.id===cat?" on":""}" data-c="${c.id}">
      <span class="tile-pic">${c.img?`<img src="${c.img}" alt="${c.n}">`:c.e}</span>
      <span class="tile-n">${c.n}</span>
    </button>`).join("");
  const cc=CATS.find(c=>c.id===cat);
  $("fbar").innerHTML=cc?`<span>دسته: <b>${cc.n}</b></span><button class="clr">نمایش همه</button>`:"";
}
function pick(id){
  cat=id;renderCats();renderGrid();
  if(id!=="all")$("products").scrollIntoView({behavior:"smooth"});
}

/* ---------- لیست محصولات ---------- */
function renderGrid(){
  setTimeout(reveal,0);
  const list=PRODUCTS.filter(p=>(cat==="all"||p.cat===cat)&&p.name.includes(term));
  $("grid").innerHTML=list.length?list.map(p=>`
    <div class="card"><a class="pic" href="#p${p.id}">${pic(p)}</a><div class="info">
      <span class="off">${fa(pct(p))}٪ تخفیف</span>
      <h3><a href="#p${p.id}">${p.name}</a></h3>
      <div class="old">${fa(p.old)} تومان</div>
      <div class="price">${fa(p.price)} تومان</div>
      <button class="add" data-id="${p.id}">افزودن به سبد</button>
    </div></div>`).join("")
  :'<div class="empty">محصولی پیدا نشد.</div>';
}

/* ---------- صفحه محصول ---------- */
function renderDetail(){
  const p=cur.p,c=p.colors[cur.ci];
  const cn=CATS.find(x=>x.id===p.cat);
  const meta=[cn?`دسته: ${cn.n}`:"",p.brand?`برند: ${p.brand}`:"",p.votes?`⭐ ${fa(p.rate)} (${fa(p.votes)} نظر)`:""].filter(Boolean).join(" • ");
  const thumbs=p.imgs.length>1
    ?`<div class="thumbs">${p.imgs.map((_,i)=>`<button class="${i===cur.im?"on":""}" data-im="${i}"><img src="${p.imgs[i]}" alt=""></button>`).join("")}</div>`:"";
  $("detail").innerHTML=`
  <a class="back" href="#products">→ بازگشت به محصولات</a>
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
  if(!p){location.hash="#products";return}
  cur={p,ci:0,im:0};
  document.title=p.name+" | znxes";
  renderDetail();
}

$("detail").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.ci!==undefined){cur.ci=+b.dataset.ci;renderDetail()}
  else if(b.dataset.im!==undefined){cur.im=+b.dataset.im;renderDetail()}
  else if(b.dataset.add){addToCart(cur.p.id,cur.ci)}
};

/* ---------- مسیریابی (با #p1 و #products) ---------- */
function route(){
  const m=location.hash.match(/^#p(\d+)$/);
  $("home").hidden=!!m;
  $("detail").hidden=!m;
  if(m){showDetail(+m[1]);window.scrollTo(0,0)}
  else{
    document.title="znxes | دراپ‌شیپینگ";
    if(location.hash==="#products")setTimeout(()=>$("products").scrollIntoView(),0);
  }
}
addEventListener("hashchange",route);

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
$("cats").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  pick(b.dataset.c===cat?"all":b.dataset.c);
};
$("fbar").onclick=e=>{if(e.target.closest("button"))pick("all")};
$("q").oninput=e=>{term=e.target.value.trim();renderGrid()};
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

/* ---------- ورود کارت‌ها از کنار هنگام اسکرول ---------- */
const io="IntersectionObserver" in window
  ?new IntersectionObserver(es=>{es.forEach(en=>{
      if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}
    })},{threshold:.1})
  :null;
function reveal(){
  document.querySelectorAll(".card:not(.in)").forEach((c,i)=>{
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

/* ---------- شروع ---------- */
renderCats();renderGrid();renderCart();draw();route();


/* ---------- هاله نوری دنبال‌کننده موس در سراسر فروشگاه ---------- */
(function(){
  const glowSelectors = [
    ".card",".perk",".tile-pic",".pd>div",".cart-btn",".admin-link",
    ".cta",".tile",".add",".add-big",".buy",".back",".pic",
    ".search",".cat",".clr",".q button",".x"
  ].join(",");
  document.addEventListener("pointermove",e=>{
    document.documentElement.style.setProperty("--mouse-x",e.clientX+"px");
    document.documentElement.style.setProperty("--mouse-y",e.clientY+"px");
    const target=e.target.closest&&e.target.closest(glowSelectors);
    document.querySelectorAll(".glow-target").forEach(el=>{
      if(el!==target)el.classList.remove("glow-target");
    });
    if(target){
      const r=target.getBoundingClientRect();
      target.classList.add("glow-target");
      target.style.setProperty("--mx",(e.clientX-r.left)+"px");
      target.style.setProperty("--my",(e.clientY-r.top)+"px");
    }
  },{passive:true});
})();
/* ---------- نور دنبال موس روی کل سایت ---------- */
const GL=".card,.perk,.pd>div,.tile-pic";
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
renderCats();renderGrid();renderCart();draw();route();