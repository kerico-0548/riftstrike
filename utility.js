(() => {
  'use strict';
  const all = [
    {kind:'frag', key:'Z', label:'Осколочная', color:'#ff8755', shape:
      '<path d="M7 10h10l3 5v5l-3 5H7l-3-5v-5z" fill="currentColor"/><path d="M4 15h16M4 20h16M10 10l-1 5v5l1 5m4-15 1 5v5l-1 5" stroke="#232c34" stroke-width="1.5"/>'},
    {kind:'flash', key:'X', label:'Световая', color:'#ffe098', shape:
      '<path d="M6 10h12v15H6z" fill="currentColor"/><path d="M13 11l-5 7h3l-1 6 6-8h-4z" fill="#232c34"/>'},
    {kind:'smoke', key:'C', label:'Дымовая', color:'#78e1dd', shape:
      '<path d="M5 10h14v15H5z" fill="currentColor"/><path d="M6 13h12M6 22h12M8 19q2-3 4-1t4-1" stroke="#232c34" stroke-width="1.8"/>'}
  ];
  const finish = item => typeof data !== 'undefined' && typeof byID !== 'undefined' && byID[data.eq?.[item.kind]];
  const icon = item => {
    const o = finish(item);
    if (o && o.type === item.kind && window.Armory?.icon) return Armory.icon(item.kind, o.skin);
    return '<svg aria-hidden="true" viewBox="0 0 24 28" fill="none" style="color:' + item.color + '">'
    + '<g stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8V5h8l5 8M9 8h6"/><circle cx="5.5" cy="5.5" r="2.7"/></g>'
    + item.shape + '</svg>';
  };
  function paint(el, item) {
    const id = finish(item)?.id || '';
    if (el.dataset.skin === id) return;
    el.dataset.skin = id;
    el.style.setProperty('--utility-color', item.color);
    el.title = item.label + ' граната' + (id ? ' · ' + finish(item).name : '');
    el.innerHTML = icon(item) + '<kbd>' + item.key + '</kbd><small></small>';
  }
  let dock, buttons, listener, last;
  function init(fn) {
    listener = fn;
    if (dock) return;
    dock = document.createElement('div');
    dock.id = 'utilityDock';
    dock.setAttribute('role','group');
    dock.setAttribute('aria-label','Гранаты');
    dock.hidden = true;
    buttons = all.map(item => {
      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.throw = item.kind;
      el.setAttribute('aria-keyshortcuts',item.key);
      paint(el, item);
      const trigger = e => {
        e.preventDefault();
        e.stopPropagation();
        if (!dock.hidden && el.getAttribute('aria-disabled') === 'false') listener(item.kind);
      };
      el.onpointerdown = e => { if (e.button === 0) trigger(e); };
      el.onclick = e => { if (e.detail === 0) trigger(e); };
      dock.appendChild(el);
      return el;
    });
    document.getElementById('battle').appendChild(dock);
  }
  function clear() {
    if (!dock) return;
    dock.hidden = true;
    dock.parentElement.classList.remove('utilityTouch');
    last = undefined;
  }
  function refresh(g, touch) {
    if (!dock) return;
    const b = g?.me, n = b?.nades;
    const available = !!(b?.hp > 0 && !g.shopping && !g.finished && !g.pauseTime && n);
    const mask = available ? (+!!n.frag | +!!n.flash << 1 | +!!n.smoke << 2) : 0;
    const locked = !!(mask && (b.cool > 0 || b.reload > 0 || g.ready > 0 || g.ops?.bomb.actor === b));
    const state = mask | (touch ? 8 : 0) | (locked ? 16 : 0);
    if (state === last) return;
    last = state;
    dock.hidden = !mask;
    // Keep thumb positions stable while throwing or switching weapons.
    dock.parentElement.classList.toggle('utilityTouch', !!touch);
    dock.classList.toggle('locked', locked);
    if (!mask) return;
    buttons.forEach((el, i) => {
      const item = all[i], count = n[item.kind] || 0;
      if (count) paint(el, item);
      el.hidden = !count;
      el.setAttribute('aria-disabled', String(locked || !count));
      el.setAttribute('aria-label', item.label + ' граната, ' + count);
      el.querySelector('small').textContent = count;
    });
  }
  window.UtilityHUD = {init, refresh, clear, all, icon};
})();
