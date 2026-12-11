(function(){
  const KEY="zx_admin_ok";
  /* هش SHA-256 از نام کاربری و رمز؛ خود رمز توی کد نیست */
  const H="3b90b27e0fe41569bbe23afb4688fce243a5f0d8f90af06e4d304a2224d0473e";
  const $=id=>document.getElementById(id);
  let loaded=false,fails=0,lockUntil=0;

  async function sha(s){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  const latin=s=>s
    .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));

  function openPanel(){
    $("login").hidden=true;
    $("app").hidden=false;
    if(!loaded){
      loaded=true;
      const s=document.createElement("script");
      s.src="admin.js";
      document.body.appendChild(s);
    }
  }

  /* اگه توی همین نشست قبلا وارد شده بود */
  try{if(sessionStorage.getItem(KEY)===H)openPanel()}catch(e){}

  $("lt").onclick=()=>{
    const p=$("lp");
    p.type=p.type==="password"?"text":"password";
  };

  $("logout").onclick=()=>{
    try{sessionStorage.removeItem(KEY)}catch(e){}
    location.reload();
  };

  $("lform").onsubmit=async e=>{
    e.preventDefault();
    const err=$("lerr"),form=$("lform"),now=Date.now();
    if(now<lockUntil){
      err.textContent="تلاش‌های اشتباه زیاد بود. "+Math.ceil((lockUntil-now)/1000)+" ثانیه دیگر دوباره امتحان کن.";
      return;
    }
    if(!(window.crypto&&crypto.subtle)){
      err.textContent="برای ورود، سایت باید با https باز شود.";
      return;
    }
    const u=latin($("lu").value.trim().toLowerCase());
    const h=await sha("znxes-admin|"+u+"|"+$("lp").value);
    if(h===H){
      try{sessionStorage.setItem(KEY,H)}catch(x){}
      fails=0;err.textContent="";
      openPanel();
    }else{
      fails++;
      if(fails>=5){
        lockUntil=Date.now()+30000;fails=0;
        err.textContent="۵ بار اشتباه وارد کردی. ۳۰ ثانیه صبر کن.";
      }else{
        err.textContent="نام کاربری یا رمز عبور اشتباه است.";
      }
      form.classList.remove("shake");void form.offsetWidth;form.classList.add("shake");
      $("lp").value="";$("lp").focus();
    }
  };
})();