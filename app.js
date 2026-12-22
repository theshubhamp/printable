const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>'
};
const icon = key => `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
const url = (m, file) => 'models/' + m.id + '/' + file;
const axis = `<svg class="axis" width="60" height="56" viewBox="0 0 60 56" aria-hidden="true">
  <path d="M28 12v22L8 45m20-11 20 11" stroke="currentColor" fill="none" stroke-width="1.5"/>
  <circle cx="28" cy="34" r="2.5"/><text x="25" y="9">Z</text><text x="0" y="51">Y</text><text x="51" y="51">X</text>
</svg>`;
function stage(m, interactive=false) {
  if(interactive) return `<div class="stage live">
    <img src="${url(m,m.poster)}" alt="${m.title}">${axis}
    <button class="expand" aria-label="Expand model">${icon('expand')}</button>
  </div>`;
  return `<button class="stage" data-preview="${m.id}" aria-label="Expand ${m.title} preview">
    <img src="${url(m,m.poster)}" alt="${m.title}">${axis}<span class="expand">${icon('expand')}</span></button>`;
}
function details(m, full=false) {
  const actions = full
    ? `<div class="downloads">${m.parts.map(part=>
      `<a class="action" href="${url(m,part.file)}" download>${part.label} ${icon('download')}</a>`
    ).join('')}</div>`
    : `<a class="action" href="#${m.id}">View model ${icon('arrow')}</a>`;
  return `<div class="info">
    <div class="category">${m.category}</div>
    ${full ? `<h1>${m.title}</h1>` : `<h2><a href="#${m.id}">${m.title}</a></h2>`}
    <p>${m.summary}</p>
    <dl>${m.specs.map(([term,value])=>`<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl>
    ${actions}
  </div>`;
}
let layout = 'grid';
function library() {
  main.innerHTML = `<div class="intro"><div><h1>Model library</h1>
    <p>Things I’ve designed and built for 3D printing.</p></div>
    <div class="switch">${['grid','list'].map(l=>`<button aria-label="${l} view" data-layout="${l}">${icon(l)}</button>`).join('')}</div></div>
    <section class="collection">${models.map(m=>`<article>${stage(m)}${details(m)}</article>`).join('')}</section>`;
  function switchLayout(mode) {
    layout = mode;
    main.querySelector('.collection').className = 'collection '+mode;
    main.querySelectorAll('[data-layout]').forEach(b=>{
      b.setAttribute('aria-pressed', b.dataset.layout === mode);
      b.onclick = () => switchLayout(b.dataset.layout);
    });
  }
  switchLayout(layout);
}
const backLink = `<a class="back" href="#models">${icon('back')} All models</a>`;
function modelPage(m) {
  main.innerHTML = `${backLink}<article>${stage(m,true)}${details(m,true)}</article>
    <section class="story"><h2>Why I built it</h2><div><p>${m.story}</p><p><strong>Designed for</strong> ${m.target}</p>
      ${m.print ? `<p><strong>Printing</strong> ${m.print}</p>` : ''}
      ${m.project ? `<p><a href="${m.project}">View the project on GitHub</a></p>` : ''}
    </div></section>
    <section class="sources"><h2>${m.sourceTitle || 'Source photos'}</h2><div class="photos">
    ${m.photos.map(([file,label],i)=>`<button data-photo="${i}"><img src="${url(m,file)}" alt="">${label}</button>`).join('')}
    </div></section>`;
  viewer.mount(m,main.querySelector('.live'));
  main.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>preview(m,m.photos,Number(b.dataset.photo)));
}
function preview(m,images,index) {
  const img = dialog.querySelector('img');
  const [prev,next] = dialog.querySelectorAll('.caption button');
  function show(step) {
    index = (index+step+images.length)%images.length;
    const [file,label] = images[index];
    img.src = url(m,file);
    img.alt = label;
    dialog.querySelector('span').textContent = label+' · '+(index+1)+' / '+images.length;
  }
  prev.hidden = next.hidden = images.length===1;
  prev.onclick = ()=>show(-1);
  next.onclick = ()=>show(1);
  dialog.onkeydown = e=>{
    if (e.key==='ArrowRight') show(1);
    if (e.key==='ArrowLeft') show(-1);
  };
  show(0);
  dialog.showModal();
}
dialog.querySelector('.close').onclick = ()=>dialog.close();
dialog.onclick = e=>{if(e.target===dialog) dialog.close()};
function route(){
  viewer.clear();
  dialog.close();
  const id = location.hash.slice(1);
  const m = models.find(item=>item.id===id);
  const about = id==='about';
  document.title = (m?.title || (about?'About':'Model library'))+' — Printable';
  document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===(about?'#about':'#models')?'page':'false'));
  if(m) modelPage(m);
  else if(about) main.innerHTML = `${backLink}<section class="about"><h1>About Printable</h1>
    <p>This is my notebook for the things I make with a 3D printer. I keep the original photos alongside each design so I can remember where I started and what I changed.</p>
    <p>Open a model to see the measurements, read the story and download the STL.</p></section>`;
  else library();
  main.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>{
    const item=models.find(entry=>entry.id===b.dataset.preview);
    viewer.open(item);
  });
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>{route();main.focus()});
route();
