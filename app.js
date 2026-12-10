'use strict';
const posts=window.posts, planned=posts.filter(p=>p.week).sort((a,b)=>a.position-b.position);
const $=id=>document.getElementById(id);
const esc=s=>(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cls=p=>p.type.toLowerCase().split(' ')[0];
$('grid').innerHTML=[...planned].reverse().map(p=>`<button type="button" class="ig-tile ${cls(p)}" data-post="${p.id}" aria-label="Open post ${p.id}: ${esc(p.title)}"><span class="slot">${p.id}</span>${p.slides.length>1?'<span class="car">▣</span>':''}<img src="${p.slides[0].preview}" alt="${esc(p.title)}" loading="lazy" width="${p.slides[0].width}" height="${p.slides[0].height}"></button>`).join('');
function card(p){
  return `<article class="card ${cls(p)} ${p.week?'':'continuation cover-'+esc(p.tone)}"><figure><button type="button" data-post="${p.id}" aria-label="Open post ${p.id}: ${esc(p.title)}"><img loading="lazy" src="${p.slides[0].preview}" alt="${esc(p.title)}"><span class="slot">${p.id}</span></button></figure><div class="card-body"><p class="smalltag">${p.week?'Slot '+String(p.position).padStart(2,'0')+' · '+esc(p.type):'Slot '+String(p.position).padStart(2,'0')+' · '+esc(p.tone_label)}</p><h3>${esc(p.title)}</h3><div class="card-actions"><button type="button" data-post="${p.id}" class="second">View caption${p.slides.length>1?' and slides':''}</button><a class="primary" download href="${p.zip||p.slides[0].file}">${p.zip?'Download all slides':'Download full-size image'}</a></div></div></article>`;
}
$('weeks').innerHTML=[1,2,3,4].map(k=>`<section aria-label="Week ${k}"><div class="week-title"><h3>Week ${k}</h3><span>Slots ${String(4*k-3).padStart(2,'0')}–${String(4*k).padStart(2,'0')}</span></div><div class="cards">${planned.filter(p=>+p.week===k).map(card).join('')}</div></section>`).join('');
const follow=posts.filter(p=>p.continuation_week).sort((a,b)=>a.position-b.position);
$('extra').innerHTML=[5,6,7,8,9,10].map(k=>{
 const ps=follow.filter(p=>+p.continuation_week===k);
 return `<section class="continue-week" aria-label="Week ${k}"><div class="week-title"><h3>Week ${k}</h3><span>Slots ${ps[0].position}–${ps[ps.length-1].position}</span></div><div class="cards">${ps.map(card).join('')}</div></section>`;
}).join('');
const views=['feed','planner','options','brand'];function route(){
  const hash=location.hash.slice(1), id=views.includes(hash)?hash:'feed';
  for(const v of views)$(v).hidden=v!==id;
  for(const a of document.querySelectorAll('[data-view]')) a.dataset.view===id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
}
addEventListener('hashchange',route);route();
let active=null, opener=null;const dlg=$('post-dialog');
function slide(i){
 const obj=active.slides[i];$('slide-image').src=obj.preview;$('slide-image').alt=active.title+' · '+obj.label;
 $('download').href=obj.file;$('download').textContent=active.slides.length>1?'Download slide '+(i+1)+' full-size':'Download full-size image';
 $('download').setAttribute('download',obj.file.split('/').pop());
 for(const b of $('slides').querySelectorAll('button')) b.setAttribute('aria-pressed',String(+b.dataset.slide===i));
}
function open(p,button){
 active=p;opener=button;$('post-label').textContent=(p.week||p.continuation_week?'WEEK '+(p.week||p.continuation_week)+' · SLOT '+String(p.position).padStart(2,'0'):'UNSCHEDULED')+' / DESIGN '+p.id;$('post-title').textContent=p.title;
 $('caption').textContent=p.caption;$('tags').textContent=p.hashtags;$('copy-state').textContent='';$('post-note').textContent=p.description;
 $('carousel-download').hidden=!p.zip;if(p.zip)$('carousel-download').href=p.zip;
 $('alt-download').hidden=!p.extra;if(p.extra){$('alt-download').href=p.extra.file;$('alt-download').textContent=p.extra.label;}
 const alt=p.extra?.caption;$('alternate-copy').hidden=!alt;$('alternate-copy').open=false;$('alt-caption').textContent=alt||'';$('copy-alt-state').textContent='';
 $('slides').innerHTML=p.slides.length===1?'':p.slides.map((s,i)=>`<button class="slide" type="button" data-slide="${i}" aria-label="Slide ${i+1}: ${esc(s.label)}">${i+1}</button>`).join('');
 slide(0);if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('close').focus();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-post]');if(b){open(posts.find(p=>p.id===b.dataset.post),b);}const s=e.target.closest('[data-slide]');if(s)slide(+s.dataset.slide);});
$('close').onclick=()=>dlg.close();dlg.addEventListener('close',()=>opener?.focus());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
async function copyText(value, status){
 try{await navigator.clipboard.writeText(value);status.textContent='Copied';}
 catch{const t=document.createElement('textarea');t.value=value;document.querySelector('.details-col').appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();status.textContent=ok?'Copied':'Select the caption text to copy.';}
}
$('copy').onclick=()=>copyText(active.caption+'\n\n'+active.hashtags,$('copy-state'));
$('copy-alternate').onclick=()=>copyText(active.extra.caption+'\n\n'+active.hashtags,$('copy-alt-state'));
const info=window.brandInfo;
const listing=items=>'<ul class="brand-list">'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
const block=(k,t,content)=>`<section class="brand-block"><p class="kicker">${k}</p><h3>${esc(t)}</h3>${content}</section>`;
$('brand-content').innerHTML=
 block('START HERE / CANVA','Set up the Canva master',`<ol class="canva-steps">${info.canva.steps.map(s=>`<li><b>${esc(s.title)}</b><p>${esc(s.text)}</p></li>`).join('')}</ol><div class="canva-recipes">${info.canva.recipes.map(r=>`<article><h4>${esc(r.title)}</h4><p class="kicker">${esc(r.size)}</p><p>${esc(r.look)}</p><p><b>${esc(r.change)}</b></p></article>`).join('')}</div><div class="guide-assets"><a class="second" href="assets/logo.png" download>Download the logo PNG</a>${info.canva.links.map(r=>`<a class="second" href="${r.url}">${esc(r.title)}</a>`).join('')}</div>`)+
 block('01 / LOGO','Use the existing mark',`<div class="logo-lockup"><img src="assets/logo.png" alt="Original Luwy’s Edge logo"><div><strong>Luwy’s Edge</strong><span>${esc(info.handle)} · ${esc(info.location)}</span></div></div>`+listing(info.logoRules))+
 block('02 / COLOUR','The palette',`<div class="brand-palette">${info.palette.map(p=>`<div><div class="swatch" style="background:${p.hex};color:${p.on}">${p.hex}</div><b>${esc(p.name)}</b><span>${esc(p.role)}</span><p>${esc(p.use)}</p></div>`).join('')}</div>`)+
 block('03 / TYPE','Fonts and when to use them',`<div class="type-grid">${info.type.map((x,i)=>`<div class="type-example type-${i}"><p class="kicker">${esc(x.name)}</p><div class="type-preview">${esc(x.sample)}</div><b>${esc(x.role)}</b><p>${esc(x.rule)}</p></div>`).join('')}</div>`)+
 block('04 / IMAGERY','Photography and illustration',listing(info.artRules))+
 block('05 / LAYOUT','Feed and export rules',listing(info.layoutRules))+
 block('06 / COPY','Voice and booking',listing(info.voiceRules)+`<div class="booking-panel"><b>${esc(info.location)}</b><a href="${info.call}">Call ${esc(info.phone)}</a><a href="${info.whatsapp}">WhatsApp</a><a href="${info.instagram}">DM ${esc(info.handle)}</a></div>`)+
 block('07 / INSTAGRAM','Suggested profile and Highlights',`<b>${esc(info.profile.display)}</b><p class="bio-sample">${info.profile.bio.map(esc).join('<br>')}</p><p><b>Highlights:</b> ${info.profile.highlights.map(esc).join(' · ')}</p>`);
