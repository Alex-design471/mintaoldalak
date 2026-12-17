(() => {
'use strict';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const file=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('#nav a').forEach(a=>{if(a.getAttribute('href')===file)a.setAttribute('aria-current','page')});
$('.menu-button').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('.menu-button').setAttribute('aria-expanded',String(open))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#nav').classList.remove('open');$('.menu-button').setAttribute('aria-expanded','false');$('.menu-button').focus()}});
const wipe=$('.page-wipe');let leaving=false;
const enter=()=>{leaving=false;wipe.classList.remove('leave');if(!reduced)wipe.classList.add('enter')};
wipe.addEventListener('animationend',e=>{if(e.animationName==='wipe-out')wipe.classList.remove('enter')});enter();addEventListener('pageshow',e=>{if(e.persisted)enter()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||reduced||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('.html')||u.pathname===location.pathname)return;e.preventDefault();if(leaving)return;leaving=true;wipe.classList.remove('enter');wipe.classList.add('leave');setTimeout(()=>location.assign(u.href),460)});
if(!reduced&&'IntersectionObserver'in window){document.documentElement.classList.add('motion');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.manifesto,.collection-row,.closing,.story-copy').forEach(el=>{el.classList.add('reveal');io.observe(el)})}
const params=new URLSearchParams(location.search);
const filters=[...document.querySelectorAll('[data-filter]')];
if(filters.length){const filter=category=>{if(!filters.some(b=>b.dataset.filter===category))category='all';filters.forEach(b=>{b.classList.toggle('active',b.dataset.filter===category);b.setAttribute('aria-pressed',String(b.dataset.filter===category))});let count=0;document.querySelectorAll('.product').forEach(p=>{p.hidden=category!=='all'&&p.dataset.category!==category;if(!p.hidden)count++});$('#catalog-count').textContent=`${count} termékkör`;const u=new URL(location.href);if(category==='all')u.searchParams.delete('c');else u.searchParams.set('c',category);history.replaceState(null,'',u.pathname+u.search)};filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));filter(params.get('c')||'all')}
const form=$('#request-form');
if(form){
const value=id=>$('#'+id).value.trim();
const prefill=params.get('termek');if(prefill)$('#product').value=prefill.slice(0,160);
const update=()=>{$('#summary-title').textContent=value('product')||'Miből legyen valami egész?';$('#summary-length').textContent=value('length')?`${value('length')} m`:'Egyeztetjük';$('#summary-size').textContent=value('diameter')||'Egyeztetjük';$('#summary-quantity').textContent=value('quantity')?`${value('quantity')} darab`:'Egyeztetjük';$('#summary-use').textContent=value('use')||'Egyeztetjük'};
const body=()=>`Érdeklődés – Domokos Kötélgyártó\n\nTermék / elképzelés: ${value('product')||'Egyeztetendő'}\nHossz: ${value('length')?value('length')+' m':'Egyeztetendő'}\nÁtmérő / méret: ${value('diameter')||'Egyeztetendő'}\nMennyiség: ${value('quantity')||'Egyeztetendő'} darab\nFelhasználás: ${value('use')||'Egyeztetendő'}\n\nMegjegyzés: ${value('notes')||'–'}\n\nNév: ${value('name')||'–'}\nE-mail: ${value('email')||'–'}\n\nKérem, egyeztessünk a kivitelről, az árról és a lehetőségekről. Ez érdeklődés, nem megrendelés.`;
form.addEventListener('input',update);form.addEventListener('change',update);
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;location.href=`mailto:dosankotel@gmail.com?subject=${encodeURIComponent('Egyedi érdeklődés – '+value('product'))}&body=${encodeURIComponent(body())}`});
$('#download-request').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([body()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='domokos-erdeklodes.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});update();
}
})();
