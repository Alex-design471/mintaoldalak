(() => {
'use strict';
const $=s=>document.querySelector(s);
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const file=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('#nav a').forEach(a=>{if(a.getAttribute('href')===file)a.setAttribute('aria-current','page')});
$('.menu-toggle').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus()}});
const cover=$('.page-cover');let leaving=false;
const enter=()=>{leaving=false;cover.classList.remove('leave');if(motion)cover.classList.add('enter')};
cover.addEventListener('animationend',e=>{if(e.animationName==='cover-out')cover.classList.remove('enter')});enter();addEventListener('pageshow',e=>{if(e.persisted)enter()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!motion||!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('.html')||u.pathname===location.pathname)return;e.preventDefault();if(leaving)return;leaving=true;cover.classList.remove('enter');cover.classList.add('leave');setTimeout(()=>location.assign(u.href),460)});
if(motion&&'IntersectionObserver'in window){document.documentElement.classList.add('motion');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.intro,.section-top,.pick,.service-list article,.prep-grid,.footer-top').forEach(el=>{el.classList.add('reveal');io.observe(el)})}
const labels={javitas:'Autójavítás',karbantartas:'Karbantartás',karosszeria:'Karosszéria'};
const params=new URLSearchParams(location.search);
const topics=new Set((params.get('temak')||'').split(',').filter(t=>Object.hasOwn(labels,t)));
const picks=[...document.querySelectorAll('[data-topic]')];
if(picks.length){const update=()=>{picks.forEach(button=>{const chosen=topics.has(button.dataset.topic);button.setAttribute('aria-pressed',String(chosen));button.querySelector('.pick-icon').textContent=chosen?'✓':'+';button.querySelector('.pick-state').textContent=chosen?'Kiválasztva':'Kiválasztom'});$('#selection-message').textContent=topics.size?`${topics.size} kiválasztott téma: ${[...topics].map(t=>labels[t]).join(', ')}.`:'Válassz témát, vagy egyszerűen írd le, mire lenne szükséged.';$('#continue-link').href=topics.size?'egyeztetes.html?temak='+encodeURIComponent([...topics].join(',')):'egyeztetes.html'};picks.forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.topic;if(topics.has(key))topics.delete(key);else topics.add(key);update()}));update()}
const form=$('#service-form');
if(form){
const checked=()=>[...form.querySelectorAll('input[name=tema]:checked')].map(i=>labels[i.value]);
form.querySelectorAll('input[name=tema]').forEach(i=>i.checked=topics.has(i.value));
const value=id=>$('#'+id).value.trim();
const update=()=>{$('#summary-car').textContent=value('car')||'Az autód adatai itt állnak össze.';$('#summary-topics').textContent=checked().join(', ')||'Még nincs kiválasztva';$('#summary-year').textContent=value('year')||'Nincs megadva';$('#summary-mileage').textContent=value('mileage')?Number(value('mileage')).toLocaleString('hu-HU')+' km':'Nincs megadva';$('#summary-description').textContent=value('description')||'A rövid leírásod az első egyeztetéshez ad támpontot.'};
const body=()=>`Szervizérdeklődés – Gyuszkó Autó Kft.\n\nTéma: ${checked().join(', ')||'Egyeztetendő'}\nAutó: ${value('car')||'Nincs megadva'}\nÉvjárat: ${value('year')||'Nincs megadva'}\nFutásteljesítmény: ${value('mileage')?value('mileage')+' km':'Nincs megadva'}\n\nA tapasztalatom / kérésem:\n${value('description')||'Még pontosítandó'}\n\nNév: ${value('name')||'–'}\nE-mail: ${value('email')||'–'}\nTelefon: ${value('phone')||'–'}\n\nEz érdeklődés. Kérem, egyeztessünk a lehetőségekről és az időpontról.`;
form.addEventListener('input',update);form.addEventListener('change',update);
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;location.href=`mailto:gyuszkoautokft@gmail.com?subject=${encodeURIComponent('Szervizérdeklődés – '+value('car'))}&body=${encodeURIComponent(body())}`});
$('#download-note').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([body()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='gyuszko-auto-szervizleiras.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});update();
}
})();
