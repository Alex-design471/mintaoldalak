(() => {
'use strict';
const $=s=>document.querySelector(s);
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const file=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('#nav a').forEach(a=>{if(a.getAttribute('href')===file)a.setAttribute('aria-current','page')});
$('.menu-toggle').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('.menu-toggle').setAttribute('aria-expanded',String(open))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#nav').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').focus()}});
const transition=$('.page-transition');let navigating=false;
const enter=()=>{navigating=false;transition.classList.remove('leave');if(motion)transition.classList.add('enter')};
transition.addEventListener('animationend',e=>{if(e.animationName==='transition-out'&&e.pseudoElement==='::before')transition.classList.remove('enter')});
enter();addEventListener('pageshow',e=>{if(e.persisted)enter()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!motion||!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('.html')||u.pathname===location.pathname)return;e.preventDefault();if(navigating)return;navigating=true;transition.classList.remove('enter');transition.classList.add('leave');setTimeout(()=>location.assign(u.href),510)});
if(motion&&'IntersectionObserver'in window){document.documentElement.classList.add('motion');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.statement,.section-top,.project-callout .wrap,.footer-call').forEach(el=>{el.classList.add('reveal');io.observe(el)})}
const services={epites:{title:'Az alapoktól indulva.',description:'Lakó- vagy nem lakóépületet tervezel? Az építés céljából, a helyszínből és a rendelkezésre álló tervekből indulunk ki.',image:'architecture',type:'Építés'},felujitas:{title:'Új fejezet a meglévőben.',description:'Egy meglévő épületben változtatnál? A jelenlegi állapotot, a tervezett munkákat és az elérni kívánt eredményt együtt pontosítjuk.',image:'renovation',type:'Felújítás'},kivitelezes:{title:'Legyen következő lépés.',description:'Megvannak az elképzeléseid vagy a terveid? Egyeztessünk a kivitelezési feladatról, a helyszínről és a projekt jelenlegi állásáról.',image:'architecture',type:'Kivitelezés'}};
document.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>{const data=services[button.dataset.service];document.querySelectorAll('[data-service]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});$('#service-title').textContent=data.title;$('#service-description').textContent=data.description;$('#service-image').src=`assets/${data.image}.webp`;$('#service-image').alt=data.type+' – hangulatfotó';$('#service-link').href='projekt.html?tipus='+encodeURIComponent(data.type);if(motion)$('#service-image').animate([{opacity:.4,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:500,easing:'ease-out'})}));
const form=$('#project-form');
if(form){
const fieldsets=[...form.querySelectorAll('[data-step]')];let step=0;
const value=id=>$('#'+id).value.trim();
const fromUrl=new URLSearchParams(location.search).get('tipus');if([...$('#type').options].some(o=>o.value===fromUrl))$('#type').value=fromUrl;
const show=(n,focus=true)=>{step=n;fieldsets.forEach((f,i)=>f.hidden=i!==step);document.querySelectorAll('.wizard-steps li').forEach((li,i)=>{if(i===step)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});$('#previous-step').hidden=step===0;$('#next-step').hidden=step===2;$('#send-project').hidden=step!==2;$('#next-step').textContent=step===0?'Tovább a részletekhez':'Tovább a kapcsolathoz';$('#wizard-status').textContent=`${step+1}. lépés / 3`;if(focus){const legend=fieldsets[step].querySelector('legend');legend.tabIndex=-1;legend.focus();legend.scrollIntoView({block:'center',behavior:motion?'smooth':'instant'})}};
const validate=fieldset=>{for(const input of fieldset.querySelectorAll('input,select,textarea')){if(!input.checkValidity()){input.reportValidity();return false}}return true};
$('#next-step').addEventListener('click',()=>{if(validate(fieldsets[step]))show(step+1)});
$('#previous-step').addEventListener('click',()=>show(Math.max(0,step-1)));
const update=()=>{$('#summary-type').textContent=value('type')||'A te projekted.';$('#summary-location').textContent=value('location')||'Még nincs megadva';$('#summary-building').textContent=value('building')||'Egyeztetjük';$('#summary-area').textContent=value('area')?`${value('area')} m²`:'Egyeztetjük';$('#summary-timing').textContent=value('timing')};
const body=()=>`Projektérdeklődés – Dortbau Bt.\n\nTípus: ${value('type')||'Egyeztetendő'}\nHelyszín: ${value('location')||'Egyeztetendő'}\nÉpület: ${value('building')||'Egyeztetendő'}\nTerület: ${value('area')?value('area')+' m²':'Egyeztetendő'}\nElképzelt kezdés: ${value('timing')}\nTervezés állása: ${value('plans')}\n\nA projekt leírása:\n${value('description')||'Egyeztetendő'}\n\nKapcsolat:\nNév: ${value('name')||'–'}\nE-mail: ${value('email')||'–'}\nTelefon: ${value('phone')||'–'}\n\nEz előzetes érdeklődés, nem megrendelés vagy időpontfoglalás. A részleteket külön egyeztetjük.`;
form.addEventListener('input',update);form.addEventListener('change',update);
form.addEventListener('submit',e=>{e.preventDefault();if(step<2){if(validate(fieldsets[step]))show(step+1);return}for(let i=0;i<fieldsets.length;i++){const invalid=[...fieldsets[i].querySelectorAll('input,select,textarea')].find(input=>!input.checkValidity());if(invalid){show(i,false);invalid.reportValidity();return}}location.href=`mailto:dortbau@freemail.hu?subject=${encodeURIComponent('Projektérdeklődés – '+value('type'))}&body=${encodeURIComponent(body())}`});
$('#download-project').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([body()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='dortbau-projektleiras.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
show(0,false);update();
}
})();
