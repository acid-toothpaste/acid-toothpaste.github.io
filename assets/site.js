document.querySelectorAll('video[data-name]').forEach(v=>{v.addEventListener('error',()=>{const d=document.createElement('div');d.className='slot';d.textContent=v.dataset.name+' video: add '+v.getAttribute('src');v.replaceWith(d)},true);const s=v.querySelector('source');if(s)s.addEventListener('error',()=>v.dispatchEvent(new Event('error')))});
(()=>{const vs=[...document.querySelectorAll('video.loop')],b=document.getElementById('motion');if(!vs.length||!b)return;
const seen=new Set();let on=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const sync=()=>{vs.forEach(v=>on&&seen.has(v)?v.play().catch(()=>{}):v.pause());document.body.classList.toggle('still',!on);b.textContent=on?'Pause animations':'Play animations'};
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));sync()});vs.forEach(v=>io.observe(v));
b.hidden=false;b.onclick=()=>{on=!on;sync()};sync()})();
