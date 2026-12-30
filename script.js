const root=document.documentElement;

// Library lights: dark by default, remembered between pages
const lamp=document.querySelector('.lamp');
const showLamp=()=>lamp.setAttribute('aria-pressed',root.dataset.lights==='on');
lamp.addEventListener('click',()=>{
  const on=root.dataset.lights!=='on';
  if(on)root.dataset.lights='on';else delete root.dataset.lights;
  try{localStorage.setItem('lights',on?'on':'off');}catch(e){}
  showLamp();
});
showLamp();

// The pointer works like a flashlight on the stacks in the background
let queued=false;
addEventListener('pointermove',e=>{
  if(queued||e.pointerType==='touch')return;
  queued=true;
  requestAnimationFrame(()=>{
    root.style.setProperty('--mx',e.clientX+'px');
    root.style.setProperty('--my',e.clientY+'px');
    queued=false;
  });
},{passive:true});

// Books open their catalog card, which flies out from the book itself
const books=[...document.querySelectorAll('.book')];
const openCard=id=>{
  const card=document.getElementById(id);
  const r=books.find(b=>b.dataset.book===id).querySelector('.book-3d').getBoundingClientRect();
  card.style.setProperty('--dx',r.left+r.width/2-innerWidth/2+'px');
  card.style.setProperty('--dy',r.top+r.height/2-innerHeight/2+'px');
  card.showModal();
  card.scrollTop=0;
};
books.forEach(b=>b.addEventListener('click',()=>openCard(b.dataset.book)));
document.querySelectorAll('.index-card').forEach(card=>{
  card.querySelector('.card-close').addEventListener('click',()=>card.close());
  // a click on the dialog element but outside its box is a click on the backdrop
  card.addEventListener('click',e=>{
    const r=card.getBoundingClientRect();
    if(e.target===card&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))card.close();
  });
});

const lightbox=document.getElementById('lightbox');
document.querySelectorAll('.zoomable').forEach(b=>b.addEventListener('click',()=>{
  const from=b.querySelector('img'),to=lightbox.querySelector('img');
  to.src=from.src;to.alt=from.alt;lightbox.showModal();
}));
if(lightbox)lightbox.addEventListener('click',()=>lightbox.close());

// Skills catalog: a drawer lights up the books that use that skill
const drawers=[...document.querySelectorAll('.drawer')];
const result=document.querySelector('.catalog-result');
drawers.forEach(d=>d.addEventListener('click',()=>{
  const on=d.getAttribute('aria-pressed')!=='true';
  const ids=on?d.dataset.books.split(' ').filter(Boolean):[];
  drawers.forEach(x=>x.setAttribute('aria-pressed',x===d&&on));
  books.forEach(b=>{
    b.classList.toggle('lit',ids.includes(b.dataset.book));
    b.classList.toggle('dim',ids.length>0&&!ids.includes(b.dataset.book));
  });
  if(!on){result.textContent='';return;}
  result.textContent=d.textContent+(ids.length?': ':': no book on these shelves yet.');
  ids.forEach(id=>{
    const link=document.createElement('button');
    link.type='button';link.className='result-link';
    link.textContent=books.find(b=>b.dataset.book===id).querySelector('strong').textContent;
    link.addEventListener('click',()=>openCard(id));
    result.append(link,' ');
  });
}));
