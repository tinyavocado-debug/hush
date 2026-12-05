/* Full screen, like a presentation: the browser's bars go and the page fills the screen; Esc or the button brings them back.
   A round button at the top right (left of the notes mark where there is one); in a session it shows only with the controls.
   F toggles it too. Browsers leave full screen when the page changes, so every page carries the button.
   iPhones don't let a page go full screen, so there (and in the installed app) the button isn't shown. */
(() => {
  const d = document, root = d.documentElement;
  const can = d.fullscreenEnabled || d.webkitFullscreenEnabled;
  if (!can || matchMedia('(display-mode: standalone)').matches) return;
  const on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const enter = () => root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : Promise.resolve(root.webkitRequestFullscreen());
  const leave = () => d.exitFullscreen ? d.exitFullscreen() : Promise.resolve(d.webkitExitFullscreen());

  const css = `
  .fs-btn { position: fixed; z-index: 8; top: calc(env(safe-area-inset-top, 0px) + 10px); right: calc(env(safe-area-inset-right, 0px) + 10px);
    width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; padding: 0;
    color: var(--ink, #efe6d8); border: 1px solid var(--line, rgba(239,230,216,.18)); background: var(--chip-on, rgba(239,230,216,.08));
    -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); transition: opacity .6s ease, transform .2s ease; -webkit-tap-highlight-color: transparent; }
  .fs-btn svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
  .fs-btn .in { display: none; } .fs-btn.on .in { display: block; } .fs-btn.on .out { display: none; }
  .fs-btn:active { transform: scale(.94); }
  .fs-btn:focus-visible { outline: 2px solid var(--ink, #efe6d8); outline-offset: 3px; }
  body:has(.fb-entry) .fs-btn { right: calc(env(safe-area-inset-right, 0px) + 58px); }
  /* in a room's session: only with the controls, in the corner the notes mark leaves */
  body[data-phase="session"] .fs-btn { right: calc(env(safe-area-inset-right, 0px) + 10px); opacity: 0; pointer-events: none; }
  body[data-phase="session"]:has(main.show-controls) .fs-btn { opacity: 1; pointer-events: auto; }
  /* in a session on the cards page: only with Pause / End */
  body:has(#sess:not([hidden])) .fs-btn { opacity: 0; pointer-events: none; }
  body:has(#sess.controls:not([hidden]), #sess.paused:not([hidden])) .fs-btn { opacity: 1; pointer-events: auto; }
  body.fb-open .fs-btn { opacity: 0 !important; pointer-events: none !important; }
  .fs-msg { position: fixed; z-index: 8; top: calc(env(safe-area-inset-top, 0px) + 58px); right: calc(env(safe-area-inset-right, 0px) + 10px); margin: 0;
    max-width: 220px; padding: 8px 12px; border-radius: 12px; font: 300 13px/1.35 var(--sans, system-ui, sans-serif); color: #f0a890;
    background: rgba(10,10,16,.75); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }`;
  const style = d.createElement('style'); style.textContent = css; d.head.appendChild(style);

  const b = d.createElement('button');
  b.type = 'button'; b.className = 'fs-btn';
  b.innerHTML = '<svg class="out" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5"/></svg>'
    + '<svg class="in" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 3v4.5H3M17 7.5h-4.5V3M12.5 17v-4.5H17M3 12.5h4.5V17"/></svg>';
  const sync = () => { const f = on(); b.classList.toggle('on', f); b.setAttribute('aria-label', f ? 'Leave full screen' : 'Full screen'); b.title = (f ? 'Leave full screen' : 'Full screen') + ' (F)'; };
  let msg;
  const fail = (e) => { // say why, so it never fails quietly
    msg?.remove(); msg = d.createElement('p'); msg.className = 'fs-msg';
    msg.textContent = "This browser didn't allow full screen" + (e && e.message ? ` (${e.message})` : '') + '.';
    d.body.appendChild(msg); setTimeout(() => msg?.remove(), 5000);
  };
  const toggle = () => { try { (on() ? leave() : enter()).catch(fail); } catch (e) { fail(e); } };
  b.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  d.addEventListener('fullscreenchange', sync); d.addEventListener('webkitfullscreenchange', sync);
  addEventListener('keydown', (e) => {
    // the Esc that leaves full screen shouldn't also close a card
    if (e.key === 'Escape' && on()) { e.stopImmediatePropagation(); return; }
    if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input, textarea, [contenteditable]')) toggle();
  }, true);
  sync();
  const add = () => d.body.appendChild(b);
  if (d.body) add(); else d.addEventListener('DOMContentLoaded', add);
})();
