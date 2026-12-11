(function(){
  const USERS="zx_users",SES="zx_session";
  const $=id=>document.getElementById(id);
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  const del=k=>{try{localStorage.removeItem(k)}catch(e){}};
  const latin=s=>String(s)
    .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const hasCrypto=()=>window.crypto&&crypto.subtle;
  async function sha(s){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  const hashOf=(phone,pw)=>sha("znxes-user|"+phone+"|"+pw);

  const bar=document.querySelector("header .bar");
  if(!bar)return;

  /* دکمه بالا چپ + منوی کاربر */
  const wrap=document.createElement("div");
  wrap.className="userwrap";
  wrap.innerHTML='<button class="user-btn" id="ubtn" type="button"></button><div class="umenu" id="umenu" hidden></div>';
  bar.appendChild(wrap);

  /* پنجره ورود و ثبت‌نام */
  const shade=document.createElement("div");
  shade.className="auth-shade";shade.id="ashade";shade.hidden=true;
  shade.innerHTML=`
    <div class="auth-card" role="dialog" aria-modal="true" aria-label="ورود و ثبت‌نام">
      <button class="auth-x" id="ax" type="button" aria-label="بستن">×</button>
      <img class="auth-logo" src="logo.png" alt="">
      <div class="auth-tabs">
        <button type="button" data-t="in" class="on">ورود</button>
        <button type="button" data-t="up">ثبت‌نام</button>
      </div>

      <form class="auth-f" id="fin" autocomplete="on">
        <label>شماره موبایل<input id="in-phone" type="tel" dir="ltr" inputmode="numeric" placeholder="09123456789" autocomplete="tel" required></label>
        <label>رمز عبور<input id="in-pw" type="password" dir="ltr" autocomplete="current-password" required></label>
        <div class="auth-err" id="ein" role="alert"></div>
        <button class="auth-go" type="submit">ورود</button>
      </form>

      <form class="auth-f" id="fup" autocomplete="on" hidden>
        <label>نام و نام خانوادگی<input id="up-name" type="text" autocomplete="name" maxlength="40" required></label>
        <label>شماره موبایل<input id="up-phone" type="tel" dir="ltr" inputmode="numeric" placeholder="09123456789" autocomplete="tel" required></label>
        <label>رمز عبور (حداقل ۶ کاراکتر)<input id="up-pw" type="password" dir="ltr" autocomplete="new-password" required></label>
        <div class="auth-err" id="eup" role="alert"></div>
        <button class="auth-go" type="submit">ساخت حساب</button>
        <small class="auth-note">اطلاعات حساب فقط روی همین دستگاه ذخیره می‌شود.</small>
      </form>
    </div>`;
  document.body.appendChild(shade);

  function current(){
    const p=read(SES),u=(read(USERS)||{})[p];
    return u?{phone:p,name:u.name}:null;
  }

  function render(){
    const u=current(),b=$("ubtn");
    b.replaceChildren();
    const a=document.createElement("span"),n=document.createElement("span");
    n.className="nm";
    if(u){
      b.classList.add("in");
      a.className="av";a.textContent=[...u.name][0];
      n.textContent=u.name;
    }else{
      b.classList.remove("in");
      a.className="ic";a.textContent="👤";
      n.textContent="ورود / ثبت‌نام";
    }
    b.append(a,n);
    $("umenu").hidden=true;
  }

  function toast(t){
    const el=$("toast");if(!el)return;
    el.textContent=t;el.classList.add("on");
    setTimeout(()=>el.classList.remove("on"),2200);
  }

  function tab(t){
    $("fin").hidden=t!=="in";
    $("fup").hidden=t!=="up";
    shade.querySelectorAll(".auth-tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
    $("ein").textContent="";$("eup").textContent="";
  }
  function openModal(t){
    tab(t||"in");
    shade.hidden=false;
    document.body.style.overflow="hidden";
    setTimeout(()=>{const f=$(t==="up"?"up-name":"in-phone");if(f)f.focus()},60);
  }
  function closeModal(){
    shade.hidden=true;
    document.body.style.overflow="";
  }

  function signIn(phone,msg){
    write(SES,phone);
    render();closeModal();
    const u=current();
    toast((msg||"خوش آمدی")+"، "+(u?u.name:""));
  }
  function logout(){
    del(SES);render();
    toast("از حساب خارج شدی");
  }

  function menu(){
    const u=current(),m=$("umenu");
    if(!u)return;
    if(!m.hidden){m.hidden=true;return}
    m.replaceChildren();
    const n=document.createElement("div");n.className="un";n.textContent=u.name;
    const p=document.createElement("div");p.className="up";p.textContent=u.phone;
    const o=document.createElement("button");o.type="button";o.textContent="خروج از حساب";o.onclick=logout;
    m.append(n,p,o);
    m.hidden=false;
  }

  $("ubtn").onclick=()=>{current()?menu():openModal("in")};
  $("ax").onclick=closeModal;
  shade.addEventListener("click",e=>{if(e.target===shade)closeModal()});
  shade.querySelector(".auth-tabs").onclick=e=>{
    const b=e.target.closest("button");if(b)tab(b.dataset.t);
  };
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){closeModal();$("umenu").hidden=true}
  });
  document.addEventListener("click",e=>{
    if(!e.target.closest(".userwrap"))$("umenu").hidden=true;
  });
  addEventListener("storage",render);

  /* ثبت‌نام */
  $("fup").onsubmit=async e=>{
    e.preventDefault();
    const err=$("eup");
    const name=$("up-name").value.trim().replace(/\s+/g," ");
    const phone=latin($("up-phone").value).replace(/\D/g,"");
    const pw=$("up-pw").value;
    if(name.length<2){err.textContent="نام را وارد کن.";return}
    if(!/^09\d{9}$/.test(phone)){err.textContent="شماره موبایل باید مثل 09123456789 باشد.";return}
    if(pw.length<6){err.textContent="رمز عبور باید حداقل ۶ کاراکتر باشد.";return}
    if(!hasCrypto()){err.textContent="برای ثبت‌نام، سایت باید با https باز شود.";return}
    const users=read(USERS)||{};
    if(users[phone]){
      tab("in");$("in-phone").value=phone;
      $("ein").textContent="با این شماره قبلاً ثبت‌نام شده است. وارد شو.";
      return;
    }
    users[phone]={name,h:await hashOf(phone,pw),t:Date.now()};
    if(!write(USERS,users)){err.textContent="ذخیره‌سازی در مرورگر ممکن نیست.";return}
    $("fup").reset();
    signIn(phone,"خوش آمدی");
  };

  /* ورود */
  $("fin").onsubmit=async e=>{
    e.preventDefault();
    const err=$("ein");
    const phone=latin($("in-phone").value).replace(/\D/g,"");
    const pw=$("in-pw").value;
    if(!hasCrypto()){err.textContent="برای ورود، سایت باید با https باز شود.";return}
    const u=(read(USERS)||{})[phone];
    if(!u||u.h!==await hashOf(phone,pw)){
      err.textContent="شماره موبایل یا رمز عبور اشتباه است.";
      $("in-pw").value="";
      return;
    }
    $("fin").reset();
    signIn(phone,"خوش برگشتی");
  };

  render();
})();