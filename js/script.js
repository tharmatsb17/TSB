// ===== ADD YOUR WORK HERE =====
// Put files in assets/work/ and set "file" to the file name (jpg, png or mp4).
const WORK = [
  {title:'Logo design', type:'design', file:''},
  {title:'Social media posts', type:'design', file:''},
  {title:'Brand identity', type:'design', file:''},
  {title:'Promo video', type:'video', file:''},
  {title:'Social media reel', type:'video', file:''},
  {title:'Motion graphics', type:'video', file:''}
];
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Letter-by-letter name
let n = 0;
document.querySelectorAll('[data-split]').forEach(el => {
  el.innerHTML = [...el.textContent].map(c => `<i style="animation-delay:${n++*.05}s">${c}</i>`).join('');
});

// Typing roles
const roles = ['graphic designer','video editor','motion graphics artist','logo designer'];
let r = 0, len = roles[0].length, step = -1;
(function type(){
  if (calm) return;
  len += step;
  $('#typed').textContent = roles[r].slice(0, len);
  let wait = step > 0 ? 90 : 45;
  if (len === roles[r].length) { step = -1; wait = 1600; }
  if (len === 0) { step = 1; r = (r+1) % roles.length; }
  setTimeout(type, wait);
})();

$('#track').innerHTML += $('#track').innerHTML;

// Work grid, filters, lightbox
const media = (w, full) => !w.file ? '' : /\.(mp4|webm)$/i.test(w.file)
  ? `<video src="assets/work/${w.file}" ${full?'controls autoplay':'muted loop autoplay'} playsinline></video>`
  : `<img src="assets/work/${w.file}" alt="${w.title}">`;
function show(f){
  $('#grid').innerHTML = '';
  WORK.filter(w => f === 'all' || w.type === f).forEach(w => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.innerHTML = media(w) + `<span>${w.title}</span>`;
    b.onclick = () => { $('#box div').innerHTML = `<h3>${w.title}</h3>` + (media(w,true) || '<p>Add this file in js/script.js to show it here.</p>'); $('#box').showModal(); };
    b.onpointermove = e => {
      if (calm) return;
      const q = b.getBoundingClientRect();
      b.style.transform = `perspective(700px) rotateY(${((e.clientX-q.left)/q.width-.5)*14}deg) rotateX(${(.5-(e.clientY-q.top)/q.height)*14}deg)`;
    };
    b.onpointerleave = () => b.style.transform = '';
    $('#grid').append(b);
  });
}
show('all');
document.querySelectorAll('.filters button').forEach(b => b.onclick = () => {
  $('.filters .on').classList.remove('on'); b.classList.add('on'); show(b.dataset.f);
});
$('#box button').onclick = () => $('#box').close();
$('#box').addEventListener('close', () => $('#box div').innerHTML = '');

// Scroll reveal and progress "playhead"
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold:.1});
document.querySelectorAll('.reveal').forEach(s => io.observe(s));
addEventListener('scroll', () => $('#playhead').style.transform = `scaleX(${scrollY/(document.body.scrollHeight-innerHeight)})`);

// Swinging ID card (drag it)
const card = $('#lanyard');
let angle = calm ? 0 : 25, speed = 0, drag = false;
card.onpointerdown = e => { drag = true; card.setPointerCapture(e.pointerId); };
card.onpointerup = card.onpointercancel = () => drag = false;
card.onpointermove = e => {
  if (!drag) return;
  const q = card.parentElement.getBoundingClientRect();
  const a = Math.atan2(q.left + q.width/2 - e.clientX, Math.max(e.clientY - q.top, 50)) * 180/Math.PI;
  speed = a - angle; angle = Math.max(-45, Math.min(45, a));
};

// Dot background that moves away from the cursor
const cv = $('#dots'), cx = cv.getContext('2d');
let dots = [], mouse = {x:-999, y:-999};
function size(){
  cv.width = innerWidth; cv.height = innerHeight;
  dots = Array.from({length: Math.min(140, innerWidth/9)}, (_, i) => ({
    x: Math.random()*cv.width, y: Math.random()*cv.height, vx: Math.random()-.5, vy: Math.random()-.5,
    s: Math.random()*3+1, c: i%3 ? '#4a46d6' : '#ffc20e'
  }));
}
size(); addEventListener('resize', size);
addEventListener('pointermove', e => mouse = {x:e.clientX, y:e.clientY});
(function loop(){
  if (!drag && !calm) { speed += -angle*.012; speed *= .985; angle += speed; }
  card.style.transform = `rotate(${angle}deg)`;
  cx.clearRect(0, 0, cv.width, cv.height);
  dots.forEach(d => {
    const dx = d.x-mouse.x, dy = d.y-mouse.y, m = Math.hypot(dx, dy);
    if (m < 130 && m > 0) { d.x += dx/m*4; d.y += dy/m*4; }
    if (!calm) { d.x = (d.x+d.vx*.5+cv.width)%cv.width; d.y = (d.y+d.vy*.5+cv.height)%cv.height; }
    cx.fillStyle = d.c; cx.beginPath(); cx.arc(d.x, d.y, d.s, 0, 7); cx.fill();
  });
  requestAnimationFrame(loop);
})();
