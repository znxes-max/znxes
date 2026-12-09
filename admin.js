const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const fa=(n,d=0)=>Number(n).toLocaleString("fa-IR",{minimumFractionDigits:d,maximumFractionDigits:d});
const fp=n=>Number(n).toLocaleString("fa-IR",{maximumFractionDigits:2});
const fn=n=>Number(n).toLocaleString("fa-IR",{useGrouping:false});
const ease=t=>t===1?1:1-Math.pow(2,-10*t);

/* شمارنده انیمیشنی */
function count(el,to,d=0,ms=1400,from=0){
  const t0=performance.now();
  (function f(t){
    const k=Math.min(1,(t-t0)/ms);
    el.textContent=fa(from+(to-from)*ease(k),d);
    if(k<1)requestAnimationFrame(f);
  })(t0);
}

/* ---------- داده‌های نمونه (بعدا با داده واقعی جایگزین کن) ---------- */
const MONTHS=["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const REV=[120,96,150,128,175,142,188,160,134,196,210,238];   // میلیون تومان
const ORD=[78,64,102,90,118,100,121,109,92,131,148,160];
const KP=[
  {t:"کل سفارش‌ها",v:14678,c:2.3,l:"نسبت به هفته قبل",i:"cart",s:[4,6,5,8,7,9,8,11]},
  {t:"مشتریان جدید",v:3912,c:5.2,l:"نسبت به ماه قبل",i:"users",s:[3,4,4,6,5,7,9,10]},
  {t:"سود خالص",v:128.4,d:1,u:"میلیون تومان",c:-0.4,l:"نسبت به هفته قبل",i:"coin",s:[9,8,9,7,8,6,7,6]},
  {t:"درآمد ماه",v:485.7,d:1,u:"میلیون تومان",c:-1.8,l:"نسبت به ماه قبل",i:"chart",s:[10,9,9,8,8,7,6,6]}
];
const DN=[["یخچال",32,"#2f6bff"],["لباسشویی",24,"#5aa2ff"],["تلویزیون",18,"#b9d3ff"],["پخت و پز",14,"#ffb703"],["سایر",12,"#43558a"]];
const NAMES=["علی رضایی","مریم احمدی","حسین کریمی","سارا موسوی","رضا نظری","نگار صادقی","امیر حسینی","زهرا کاظمی"];
const PRODS=["یخچال ساید بای ساید","لباسشویی ۸ کیلویی","تلویزیون ۵۰ اینچ","هوافر ۵ لیتری","جارو شارژی","قهوه‌ساز اسپرسو","ظرفشویی ۱۴ نفره","اتو بخار"];
const PRICES=[45,24,21,3.2,6.9,7.9,28.5,1.65];
const ST=[["در انتظار","w"],["در حال ارسال","s"],["تحویل شده","d"],["لغو شده","x"]];

const IC={
  dash:"M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  box:"M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  cart:"M3 4h2l2.4 10.5h10.2L20 7H6M9.5 19.5h.01M17 19.5h.01",
  users:"M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 3-5 6-5s6 2 6 5M17 6a2.5 2.5 0 010 5M18 14c2 .6 3 2 3 5",
  chart:"M4 20V11M10 20V4M16 20v-6M2 20h20",
  doc:"M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  gear:"M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  coin:"M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.5-1 1.4-2.5 1.6-2.5.6-2.5 1.6 1 1.5 2.5 1.5 2.5-.5 2.5-1.5"
};

/* ---------- تاریخ ---------- */
$("#date").textContent=new Intl.DateTimeFormat("fa-IR",{dateStyle:"full"}).format(new Date());

/* ---------- منوی کناری ---------- */
const NV=[["dash","داشبورد"],["box","محصولات"],["grid","دسته‌بندی"],["cart","سفارش‌ها"],["users","مشتریان"],["chart","گزارش مالی"],["doc","فاکتورها"],["gear","تنظیمات"]];
$("#nav").innerHTML='<i class="ind"></i>'+NV.map((n,i)=>
  `<a href="#" class="${i?"":"on"}"><svg viewBox="0 0 24 24"><path d="${IC[n[0]]}"/></svg><span>${n[1]}</span></a>`).join("");
function ind(a){
  const i=$(".ind");if(!i||!a)return;
  i.style.height=a.offsetHeight+"px";
  i.style.transform=`translateY(${a.offsetTop}px)`;
}
$("#nav").onclick=e=>{
  const a=e.target.closest("a");if(!a)return;
  e.preventDefault();
  $$("#nav a").forEach(x=>x.classList.toggle("on",x===a));
  ind(a);
};
const fixInd=()=>ind($("#nav a.on"));
addEventListener("load",fixInd);addEventListener("resize",fixInd);
document.fonts&&document.fonts.ready.then(fixInd);

/* ---------- کارت‌های بالا ---------- */
function spark(s){
  const mx=Math.max(...s),mn=Math.min(...s),w=120,h=36;
  const pts=s.map((v,i)=>[i*w/(s.length-1),h-3-(v-mn)/(mx-mn||1)*(h-8)]);
  const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join("");
  return `<svg class="sp" viewBox="0 0 ${w} ${h}"><path class="ar" d="${d}L${w} ${h}L0 ${h}Z"/><path pathLength="1" d="${d}"/></svg>`;
}
$("#kpis").innerHTML=KP.map((k,i)=>`
  <article class="panel kpi" style="--i:${i}">
    <div class="ic"><svg viewBox="0 0 24 24"><path d="${IC[k.i]}"/></svg></div>
    <div class="kt">${k.t}</div>
    <div class="kv"><b>۰</b><small>${k.u||""}</small></div>
    <div class="tr ${k.c>0?"up":"dn"}">${k.c>0?"▲":"▼"} ${fa(Math.abs(k.c),1)}٪ <span>${k.l}</span></div>
    ${spark(k.s)}
  </article>`).join("");
setTimeout(()=>{
  $$(".kv b").forEach((b,i)=>count(b,KP[i].v,KP[i].d||0,1500+i*150));
  $$(".sp").forEach(s=>s.classList.add("go"));
},300);

/* ---------- نمودار ستونی ---------- */
let range=6;
function bars(){
  const r=REV.slice(-range),o=ORD.slice(-range),m=MONTHS.slice(-range);
  const mx=Math.ceil(Math.max(...r,...o)/50)*50;
  $("#ys").innerHTML=[0,1,2,3,4].map(k=>`<span>${fa(mx*k/4)}</span>`).join("");
  $("#bars").innerHTML=r.map((v,i)=>`
    <div class="g" style="--i:${i}">
      <div class="pr">
        <b class="bar" data-h="${v/mx*100}" data-v="${fa(v)}"></b>
        <b class="bar b" data-h="${o[i]/mx*100}" data-v="${fa(o[i])}"></b>
      </div>
      <span>${m[i]}</span>
    </div>`).join("");
  requestAnimationFrame(()=>requestAnimationFrame(()=>$$(".bar").forEach(b=>b.style.height=b.dataset.h+"%")));
}
$("#tabs").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  $$("#tabs button").forEach(x=>x.classList.toggle("on",x===b));
  range=+b.dataset.r;bars();
};
bars();

/* ---------- گیج ---------- */
const P=65.3;
(function(){
  const n=32,cx=150,cy=150,r1=104,r2=134;let s="";
  for(let i=0;i<n;i++){
    const a=Math.PI*i/(n-1),c=Math.cos(a),sn=Math.sin(a),on=i/(n-1)<=P/100;
    s+=`<line x1="${(cx+r1*c).toFixed(1)}" y1="${(cy-r1*sn).toFixed(1)}" x2="${(cx+r2*c).toFixed(1)}" y2="${(cy-r2*sn).toFixed(1)}" class="tk${on?" on":""}" style="--d:${i*35}ms;--h:${222-i*1.2}"/>`;
  }
  $("#gauge").innerHTML=s;
})();
setTimeout(()=>{$$(".tk.on").forEach(t=>t.classList.add("go"));count($("#gv"),P,1,1800)},500);

/* ---------- نمودار دایره‌ای ---------- */
const TOT=186.4,R=72,C=2*Math.PI*R;
(function(){
  let o=0;
  $("#don").innerHTML=DN.map((d,i)=>{
    const len=C*d[1]/100;
    const s=`<circle cx="90" cy="90" r="${R}" stroke="${d[2]}" style="stroke-dasharray:0 ${C};--d:${400+i*160}ms" stroke-dashoffset="${-o}" data-l="${len-3}" data-i="${i}"/>`;
    o+=len;return s;
  }).join("");
})();
$("#dleg").innerHTML=DN.map((d,i)=>`<li data-i="${i}"><i style="background:${d[2]}"></i>${d[0]}<span>${fa(d[1])}٪</span></li>`).join("");
setTimeout(()=>{
  $$("#don circle").forEach(c=>c.style.strokeDasharray=`${c.dataset.l} ${C}`);
  count($("#dt"),TOT,1,1800);
},200);
const dv=$("#dv");
function hot(i){
  dv.classList.toggle("hov",i!=null);
  $$("#don circle").forEach(c=>c.classList.toggle("hot",+c.dataset.i===i));
  if(i==null){$("#dt").textContent=fa(TOT,1);$("#dl").textContent="کل فروش (میلیون تومان)"}
  else{$("#dt").textContent=fa(TOT*DN[i][1]/100,1);$("#dl").textContent=DN[i][0]}
}
$("#dleg").onmouseover=e=>{const l=e.target.closest("li");if(l)hot(+l.dataset.i)};
$("#dleg").onmouseleave=()=>hot(null);
$("#don").onmouseover=e=>{const c=e.target.closest("circle");if(c)hot(+c.dataset.i)};
$("#don").onmouseleave=()=>hot(null);

/* ---------- سفارش‌های زنده ---------- */
let oid=14672,bc=3;
const rnd=a=>a[Math.random()*a.length|0];
const mkO=()=>{const j=Math.random()*PRODS.length|0;return{id:++oid,n:rnd(NAMES),p:PRODS[j],m:PRICES[j],s:ST[Math.random()*3|0]}};
const row=(o,n=0,cls="")=>`<tr class="${cls}" style="--n:${n}"><td>#${fn(o.id)}</td><td>${o.n}</td><td>${o.p}</td><td>${fp(o.m)} م.ت</td><td><span class="chip ${o.s[1]}">${o.s[0]}</span></td></tr>`;
$("#ord").innerHTML=Array.from({length:6},mkO).reverse().map((o,i)=>row(o,i)).join("");

function toast(t){
  const el=document.createElement("div");
  el.className="toast";el.textContent=t;
  $("#toasts").appendChild(el);
  setTimeout(()=>el.remove(),4700);
}
function addOrder(){
  const o=mkO();o.s=ST[0];
  const tb=$("#ord");
  tb.insertAdjacentHTML("afterbegin",row(o,0,"new"));
  if(tb.children.length>6)tb.lastElementChild.remove();
  toast(`سفارش جدید #${fn(o.id)} — ${o.n} — ${fp(o.m)} میلیون تومان`);
  const from=KP[0].v;KP[0].v++;
  count($(".kv b"),KP[0].v,0,500,from);
  bc++;$("#bc").textContent=fn(bc);
}
setTimeout(addOrder,3500);
setInterval(addOrder,8000);

/* ---------- هاله نوری دنبال‌کننده موس در سراسر پنل ---------- */
(function(){
  const glowSelectors=[
    ".panel",".side",".nav a",".bell",".me",".tabs button",
    ".btn",".back",".bar",".g",".bar"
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