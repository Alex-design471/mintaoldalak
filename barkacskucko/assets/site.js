(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('#nav a').forEach(a => { if (a.getAttribute('href') === current) a.setAttribute('aria-current','page'); });
  $('.menu-toggle').addEventListener('click', () => {
    const open = $('#nav').classList.toggle('open');
    $('.menu-toggle').setAttribute('aria-expanded',String(open));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
      $('#nav').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false'); $('.menu-toggle').focus();
    }
  });
  const curtain = document.createElement('div'); curtain.className = 'page-curtain'; curtain.setAttribute('aria-hidden','true'); curtain.innerHTML = '<span>b.</span>'; document.body.append(curtain);
  let navigating = false;
  const enter = () => { navigating = false; curtain.classList.remove('leave'); if (motion) curtain.classList.add('enter'); };
  curtain.addEventListener('animationend', e => { if (e.animationName === 'curtain-out' && e.pseudoElement === '::before') curtain.classList.remove('enter'); });
  enter(); addEventListener('pageshow', e => { if (e.persisted) enter(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!motion || !a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const dest = new URL(a.href, location.href);
    if (dest.origin !== location.origin || !/\.html$/.test(dest.pathname) || dest.pathname === location.pathname) return;
    e.preventDefault(); if (navigating) return; navigating = true; curtain.classList.remove('enter'); curtain.classList.add('leave'); setTimeout(() => location.assign(dest.href),560);
  });
  if (motion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); observer.unobserve(e.target); } }),{threshold:.12});
    document.querySelectorAll('.introduction,.section-heading,.category-doors>a,.visit,.catalog-group,.contact-layout').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  }
  const storageKey = 'barkacskucko-project-v1';
  let state = {items:[],notes:''};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.items)) state = {items:saved.items.filter(x => typeof x === 'string').map(x => x.slice(0,120)).slice(0,100),notes:typeof saved.notes === 'string' ? saved.notes.slice(0,2000) : ''};
  } catch {}
  let toastTimer;
  function notify(message) { const el = $('.toast'); el.textContent = message; el.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('visible'),2600); }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch { notify('A böngésző nem engedi a mentést. Töltsd le a listát, hogy megmaradjon.'); }
    update();
  }
  function add(name) {
    name = name.trim().slice(0,120);
    if (!name) return;
    if (state.items.length >= 100) { notify('A listára legfeljebb 100 tételt tehetsz.'); return; }
    if (state.items.some(x => x.toLocaleLowerCase('hu') === name.toLocaleLowerCase('hu'))) { notify('Ez már szerepel a listádon.'); return; }
    state.items.push(name); save(); notify('Hozzáadva a projektlistádhoz.');
  }
  function update() {
    document.querySelectorAll('.list-count').forEach(el => el.textContent = state.items.length);
    document.querySelectorAll('[data-add]').forEach(button => { const added = state.items.includes(button.dataset.add); button.setAttribute('aria-pressed',String(added)); button.firstChild.textContent = added ? 'A listádon van ' : 'Listára teszem '; });
    const list = $('#project-list'); if (!list) return;
    list.replaceChildren();
    state.items.forEach((name,index) => {
      const li = document.createElement('li'),text = document.createElement('span'),remove = document.createElement('button');
      text.textContent = name; remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label',`${name} eltávolítása`);
      remove.addEventListener('click', () => { state.items.splice(index,1); save(); const remaining = list.querySelectorAll('button'); if (remaining.length) remaining[Math.min(index,remaining.length-1)].focus(); else $('#item-name').focus(); });
      li.append(text,remove); list.append(li);
    });
    $('#item-total').textContent = `${state.items.length} tétel`; $('#empty-list').hidden = state.items.length > 0;
  }
  document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => add(button.dataset.add)));
  const presets = {polc:['Csavarok – méret és mennyiség egyeztetendő','Tiplik – falazathoz választandó','Megfelelő kéziszerszám'],kert:['Kerti szerszám – pontos típus egyeztetendő','Oszloptartó – méret egyeztetendő'],javitas:['Kéziszerszám – a munkához választandó','Kötőelem – méret egyeztetendő']};
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => { presets[button.dataset.preset].forEach(name => { if (state.items.length < 100 && !state.items.includes(name)) state.items.push(name); }); save(); notify('Kiinduló lista hozzáadva. Pontosítsd a méreteket és típusokat.'); }));
  const form = $('#add-item');
  if (form) {
    $('#project-notes').value = state.notes;
    $('#project-notes').addEventListener('input', e => { state.notes = e.target.value; save(); });
    form.addEventListener('submit', e => { e.preventDefault(); add($('#item-name').value); $('#item-name').value = ''; $('#item-name').focus(); });
    const text = () => `Barkácskuckó – Érdeklődési lista\n\n${state.items.map(item => '- '+item).join('\n')}\n\nMegjegyzés:\n${state.notes || '–'}\n\nKérem, jelezzék az elérhető típusokat, méreteket és árakat.\nEz érdeklődés, nem rendelés.`;
    $('#email-list').addEventListener('click', () => { if (!state.items.length) { notify('Előbb adj hozzá legalább egy tételt.'); $('#item-name').focus(); return; } location.href = `mailto:aniko_balint@freemail.hu?subject=${encodeURIComponent('Érdeklődés – barkácsprojekt')}&body=${encodeURIComponent(text())}`; });
    $('#print-list').addEventListener('click', () => window.print());
    $('#download-list').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([text()],{type:'text/plain;charset=utf-8'})); const a = document.createElement('a'); a.href = url; a.download = 'barkacskucko-projektlista.txt'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000); });
  }
  addEventListener('storage', e => { if (e.key === storageKey) { try { const saved = JSON.parse(e.newValue); if (saved && Array.isArray(saved.items) && saved.items.every(x => typeof x === 'string') && typeof saved.notes === 'string') { state = {items:saved.items.slice(0,100),notes:saved.notes.slice(0,2000)}; if ($('#project-notes')) $('#project-notes').value = state.notes; update(); } } catch {} } });
  update();
})();
