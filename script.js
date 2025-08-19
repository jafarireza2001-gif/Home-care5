// Theme auto-switch by local time: dark 19:00–06:59, light otherwise
(function autoTheme(){
  try{
    const h = new Date().getHours();
    document.documentElement.setAttribute('data-theme', (h >= 19 || h <= 6) ? 'dark' : 'light');
  }catch(e){}
})();

// Live counters with robust fallback
(function liveCounters(){
  const counters = document.querySelectorAll('.count');
  if(!counters.length) return;
  const animateCount = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const dur = 1400;
    const start = performance.now();
    const step = (now)=>{
      const p = Math.min((now - start)/dur, 1);
      const eased = 1 - Math.pow(1-p, 3);
      el.textContent = Math.round(target*eased).toLocaleString('fa-IR') + suffix;
      if(p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((ents)=>{
      ents.forEach(ent => { if(ent.isIntersecting){ animateCount(ent.target); io.unobserve(ent.target); } });
    }, {threshold: 0.6});
    counters.forEach(c=>io.observe(c));
  } else {
    counters.forEach(animateCount);
  }
})();

// Services slider with full list and your images (assets/* with fallbacks)
const SERVICES = [
  { key:"foley",  title:"سوند ادراری", img:"assets/foley.jpg", fallback:"https://images.unsplash.com/photo-1580281657527-47e2b8a8e6bd?q=80&w=1200&auto=format&fit=crop", desc:"نصب و تعویض سوند ادراری توسط پرستار مجاز."},
  { key:"ngtube", title:"لوله معده (بینی) — NG Tube", img:"assets/ngtube.jpg", fallback:"https://images.unsplash.com/photo-1580281657855-3b015b44d6e2?q=80&w=1200&auto=format&fit=crop", desc:"کارگذاری، فیکس و آموزش مراقبت از NG."},
  { key:"bedsore", title:"مراقبت از زخم بستر", img:"assets/bedsore.jpg", fallback:"https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?q=80&w=1200&auto=format&fit=crop", desc:"پانسمان، پیشگیری و برنامه مراقبت."},
  { key:"suture", title:"بخیه زخم", img:"assets/suture.jpg", fallback:"https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=1200&auto=format&fit=crop", desc:"بخیه استریل زخم‌های سرپایی."},
  { key:"remove", title:"کشیدن بخیه", img:"assets/remove-suture.jpg", fallback:"https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=1200&auto=format&fit=crop", desc:"برداشتن بخیه طبق پروتکل و ارزیابی ترمیم."},
  { key:"bp-glucose", title:"کنترل قند و فشار خون در منزل", img:"assets/bp-glucose.jpg", fallback:"https://images.unsplash.com/photo-1612538492489-c1f1a1b3bd7b?q=80&w=1200&auto=format&fit=crop", desc:"پایش منظم، ثبت و آموزش مدیریت."},
  { key:"physio", title:"فیزیوتراپی در منزل", img:"assets/physio.jpg", fallback:"https://images.unsplash.com/photo-1519823551278-64ac92734fb1?q=80&w=1200&auto=format&fit=crop", desc:"توان‌بخشی و تمرین‌درمانی اختصاصی."},
  { key:"gp", title:"ویزیت پزشک عمومی در منزل", img:"assets/gp.jpg", fallback:"https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1200&auto=format&fit=crop", desc:"معاینه و تجویز توسط پزشک عمومی."},
  { key:"id", title:"ویزیت متخصص عفونی در منزل", img:"assets/infectious.jpg", fallback:"https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=1200&auto=format&fit=crop", desc:"ارزیابی عفونت و درمان آنتی‌بیوتیکی."},
  { key:"neuro", title:"ویزیت متخصص اعصاب (نورولوژیست) در منزل", img:"assets/neuro.jpg", fallback:"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop", desc:"بررسی مشکلات عصبی و پیگیری درمان."},
  { key:"im", title:"ویزیت متخصص داخلی در منزل", img:"assets/internal.jpg", fallback:"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop", desc:"مدیریت بیماری‌های داخلی و مزمن."},
  { key:"lab", title:"نمونه‌گیری و پیگیری جواب آزمایش خون", img:"assets/lab.jpg", fallback:"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop", desc:"نمونه‌گیری در منزل و ارسال به آزمایشگاه."},
  { key:"checkup", title:"چکاپ خون", img:"assets/checkup.jpg", fallback:"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop", desc:"پکیج‌های چکاپ متناسب با سن و شرایط."},
  { key:"phlebotomy", title:"فصد خون", img:"assets/phlebotomy.jpg", fallback:"https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop", desc:"فصد/حجامت با رعایت اصول بهداشتی."},
  { key:"suction", title:"ساکشن ترشحات ریوی بیماران ICU", img:"assets/suction.jpg", fallback:"https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?q=80&w=1200&auto=format&fit=crop", desc:"ساکشن استریل و آموزش مراقبت."},
  { key:"colostomy", title:"تعویض کلستومی", img:"assets/colostomy.jpg", fallback:"https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?q=80&w=1200&auto=format&fit=crop", desc:"تعویض کیسه و مراقبت از استوما."},
];

(function slider(){
  const track = document.getElementById('track');
  const dotsWrap = document.getElementById('dots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  if(!track) return;

  function slideCard(s){
    return `<div class="slide">
      <article class="card" aria-label="${s.title}">
        <img loading="lazy" src="${s.img}" alt="${s.title}" onerror="this.onerror=null;this.src='${s.fallback}'"/>
        <div class="content">
          <h3>${s.title}</h3>
          <p class="muted">${s.desc}</p>
          <ul class="bul">
            <li>هماهنگی: <a href='tel:09381742510'>۰۹۳۸۱۷۴۲۵۱۰</a></li>
            <li><span class="tag">قیمت پس از تماس</span></li>
          </ul>
        </div>
      </article>
    </div>`;
  }

  function render(){
    track.innerHTML = SERVICES.map(slideCard).join('');
    dotsWrap.innerHTML = SERVICES.map((_,i)=>`<span class="dot${i===0?' active':''}" data-i="${i}"></span>`).join('');
    idx = 0; calc(); update();
  }

  let idx = 0, perView = 1, slideW = 0, startX=0, isDown=false;
  function calc(){
    const w = track.getBoundingClientRect().width;
    const firstSlide = track.querySelector('.slide');
    if(!firstSlide) return;
    const sW = firstSlide.getBoundingClientRect().width;
    slideW = sW;
    perView = Math.max(1, Math.round(w / sW));
  }
  function update(){
    const x = idx * slideW;
    track.style.transform = `translateX(${document.dir==='rtl'? x : -x}px)`;
    [...dotsWrap.children].forEach((d,i)=>d.classList.toggle('active', Math.floor(idx/perView)===i));
  }
  function next(){ idx = Math.min(idx + perView, Math.max(0, track.children.length - perView)); update(); }
  function prev(){ idx = Math.max(idx - perView, 0); update(); }

  // Touch/drag
  track.addEventListener('touchstart', e => { isDown=true; startX = e.touches[0].clientX; }, {passive:true});
  track.addEventListener('touchmove', e => {
    if(!isDown) return;
    const dx = e.touches[0].clientX - startX;
    if(Math.abs(dx) > 40){ (dx < 0 ? (document.dir==='rtl'? prev():next()) : (document.dir==='rtl'? next():prev())); isDown=false; }
  }, {passive:true});
  track.addEventListener('touchend', ()=> isDown=false);

  // Buttons + dots
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);
  dotsWrap.addEventListener('click', (e)=>{
    const d = e.target.closest('.dot'); if(!d) return;
    const i = Number(d.dataset.i)||0;
    idx = i * perView;
    update();
  });

  window.addEventListener('resize', ()=>{ calc(); update(); });
  window.addEventListener('DOMContentLoaded', ()=>{ render(); });
  window.addEventListener('load', ()=>{ calc(); update(); });
})();

// Footer year
document.getElementById('year')?.textContent = new Date().getFullYear();
