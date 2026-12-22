// CSS-module roles verified against Desktop 0.2.0-rc.2. Match complete
// class tokens rather than a build-specific hash. No DOM or event replacement.
function role(name) {
  return `:is([class$="_${name}"],[class*="_${name} "])`;
}

/** Build the wallpaper and sticker stylesheet. Image sources are passed in as
 * URLs so the caller can swap in user-supplied artwork without rebuilding the
 * selectors here.
 * @param sources - `{ wallpaper, stickers }` where stickers is six URLs.
 * @returns the art-mode CSS text.
 */
export function artCss(sources) {
  const wallpaperUrl = sources.wallpaper;
  const individualUrls = sources.stickers;
  // Conversation viewports also have a "frame" role: only the shell owns art.
  const sidebar = role('sidebarCol'), frame = `${role('frame')}:has(> ${sidebar})`;
  const canvas = `${role('centerCol')},${role('rightbarCol')}`;
  const fullscreenOpen = ':has([data-sidebar-right-panel="fullscreen"][data-sidebar-right-open]:not([aria-hidden="true"]))';
  const newIcon = `button${role('newSession')} ${role('newSessionContent')}`;
  const send = `button${role('primary')}:is([aria-label^="发送"],[aria-label^="Send"])`;
  // The composer's primary button doubles as the stop button while a turn runs:
  // same element, same `_primary` class, label switched to 「停止生成」. Our token
  // set paints it with `button-info-fill`, which this theme maps to the pale
  // `raised` fill, so mid-run it read as washed out. Give that state the accent.
  const stop = `button${role('primary')}:is([aria-label^="停止"],[aria-label^="Stop"])`;
  // The same button also turns into the steer action while a turn runs (label
  // 「插话发送」/ "Steer message"), and into the queue action in queue mode. The
  // steer state replaces the running turn's stop control, so it takes the accent
  // too. The queue dock's per-row 插话发送 icon is a ghost button (no fill), so it
  // only needs the accent as its icon colour — painting a filled pill there would
  // turn a 28px icon into a block.
  const steerLabel = `:is([aria-label^="插话"],[aria-label^="Steer"])`;
  const steer = `button${role('primary')}${steerLabel}`;
  const steerGhost = `button${steerLabel}:not(${role('primary')})`;
  const hello = role('fishHitbox');
  // A deleted slot carries no URL: emit no image instead of url("undefined"),
  // which would otherwise paint a broken-image icon over the button.
  const sticker = index => {
    const url = individualUrls[index];
    if (!url) return 'background-image:none';
    return `background-image:url("${url}");background-size:contain;background-repeat:no-repeat;background-position:center;pointer-events:none`;
  };
  // A deleted slot must fall back to the host's own appearance: skip every rule
  // that hides the native icon, resizes the button or paints a pseudo-element,
  // so the button looks exactly like it does without this theme.
  const present = index => Boolean(individualUrls[index]);
  return `
body[data-dct-art="dark"]{background-color:#15283B;--dct-scene:linear-gradient(90deg,rgba(21,40,59,.65),rgba(21,40,59,.61)),url("${wallpaperUrl}");--dct-glass:rgba(21,40,59,.20)}
body[data-dct-art="light"]{background-color:#FAF8F2;--dct-scene:linear-gradient(90deg,rgba(250,248,242,.80),rgba(250,248,242,.76)),url("${wallpaperUrl}");--dct-glass:rgba(250,248,242,.32)}
body[data-dct-art]{background-image:var(--dct-scene);background-size:cover;background-position:center;background-attachment:fixed}
body[data-dct-art] ${frame}{background-image:var(--dct-scene);background-size:cover;background-position:center;background-color:transparent}
body[data-dct-art] :is(${canvas}){background:transparent}
body[data-dct-art] ${sidebar}{background:transparent;position:relative;isolation:isolate}
body[data-dct-art] ${sidebar}::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var(--dct-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
body[data-dct-art] ${sidebar} ${role('root')}{background:transparent}
body[data-dct-art] ${frame}::before{background:var(--dct-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
body[data-dct-art] ${role('rightbarCol')}{background:var(--dct-glass);backdrop-filter:blur(8px)}
/* 0.3 fullscreen right panel overlays the whole frame from inside the right
   column. Art mode's right-column backdrop-filter (above) makes that column a
   stacking context, so the panel's dock layer 40 is trapped below the centre
   column's composer (9) and conversation chrome. While fullscreen is open:
   raise the right column itself above the frame, hide the sidebar and centre
   column so no app chrome leaks through, and frost the panel against the
   still-painted full-window wallpaper (blur the scene, not the app beneath).
   The host delays the frame's data-rightbar-fullscreen marker until the panel's
   slide-in transform transition has finished, so gating on that marker showed
   the solid content entering over the app first and switched to the frosted
   backdrop only afterwards. Gate on the panel's own live open marker instead:
   the sidebar/centre column leave and the wallpaper frost appears at once,
   while the docked content animates in over that ready backdrop. The closed
   panel stays mounted with aria-hidden (and without open), so closing the
   sidebar still restores the main UI immediately. */
 body[data-dct-art] ${frame}${fullscreenOpen} > :is(${sidebar},${role('centerCol')}){visibility:hidden}
 body[data-dct-art] ${frame}${fullscreenOpen} ${role('rightbarCol')}:has([data-sidebar-right-panel="fullscreen"]){z-index:1000;background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none}
 body[data-dct-art] ${frame}${fullscreenOpen} [data-sidebar-right-panel="fullscreen"]{background:var(--dct-glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:40}
 body[data-dct-art] ${frame}${fullscreenOpen} [data-sidebar-right-panel="fullscreen"] [data-dockkit-host="dock"]{background:transparent}
body[data-dct-art="dark"]{--dct-input-glass:rgba(16,34,50,.92)}
body[data-dct-art="light"]{--dct-input-glass:rgba(250,248,242,.95)}
/* The send box keeps no backdrop-filter here. A large blur stacked on the
   full-window wallpaper re-composites on every hover repaint, which shows up as
   the whole conversation area flickering on Windows/Electron. The tint stays
   near-opaque, and the small 3px blur the theme adds lives in its own rule in
   glass.js so this colour-only file has no filter in it. The other glass layers
   (sidebar, top bar, right rail) keep their blur(8px). */
body[data-dct-art] ${role('card')}:has(${role('input')}){background:var(--dct-input-glass);background-image:none;border:1px solid var(--dsw-alias-border-l2)}
/* Native dropdowns ignore the token layer on Windows and paint a white list, so
   the options would be white-on-white in the dark scheme. (Upstream 0.3.4.) */
body[data-dct-art] select,body[data-dct-art] option{background-color:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
body[data-dct-art] ${role('frame')}:not(:has(> ${sidebar})){background-image:none;background-color:transparent}
body[data-dct-personal] ${role('menu')}:has([role="listbox"]){background:var(--dsw-specific-menu);background-image:none;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 8px 28px rgba(0,0,0,.24)}
body[data-dct-art] ${role('root')}:has(> ${role('stack')}>${role('headline')}){justify-content:flex-start;align-items:center}
body[data-dct-personal] ${role('headline')}:has(${hello}){justify-content:flex-start;text-align:left;gap:12px;font-size:22px;line-height:1.5}
body[data-dct-personal] ${role('titleGroup')}:has(> ${role('previewBadge')}){justify-content:flex-start;flex:1;min-width:0}
body[data-dct-personal] ${role('titleGroup')}>${role('previewBadge')}{display:none}
body[data-dct-personal] ${role('stack')}:has(>${role('headline')}){margin-right:auto;max-width:min(620px,100%);gap:18px}
body[data-dct-personal] ${role('root')}:has(> ${role('stack')}){padding-left:clamp(24px,4vw,56px);padding-right:24px}
body[data-dct-personal] ${role('composerStack')}${role('composerHero')}{width:38%;min-width:min(360px,calc(100% - 48px));max-width:calc(100% - 48px);align-self:flex-start;margin-left:clamp(24px,3vw,56px);container-type:inline-size}
body[data-dct-personal] ${role('composerHero')} ${role('card')}:has(${role('input')}){width:100%;max-width:none;box-sizing:border-box}
body[data-dct-personal] ${role('composerHero')} ${role('input')}{min-height:clamp(52px,10cqw,160px)}
body[data-dct-personal] ${role('composerHero')} ${role('root')}:has(> ${role('stack')}){width:100%;box-sizing:border-box;padding:0}
${present(0) ? `body[data-dct-stickers] ${newIcon}{gap:8px;justify-content:flex-start;width:100%}
body[data-dct-stickers] ${newIcon}::before{content:"";width:36px;height:36px;flex:none;${sticker(0)};background-size:150%;background-position:50% 35%;border-radius:50%;background-color:var(--dsw-specific-menu);box-shadow:0 0 0 1px var(--dsw-alias-border-l2)}
body[data-dct-stickers] ${newIcon}>svg{display:none}` : ''}
${present(5) ? `body[data-dct-stickers] ${send}{position:relative;width:88px;height:46px;border-radius:12px}
body[data-dct-stickers] ${send}>svg{visibility:hidden}
body[data-dct-stickers] ${send}::before{content:"";position:absolute;left:3px;top:3px;width:40px;height:40px;${sticker(5)};background-size:145%;background-position:55% 75%;border-radius:50%;background-color:var(--dsw-specific-menu)}
body[data-dct-stickers] ${send}::after{content:"发送";position:absolute;right:8px;top:50%;transform:translateY(-50%);font:500 13px/20px sans-serif;color:var(--dsw-alias-label-primary);pointer-events:none}
body[data-dct-stickers] ${send}:disabled{opacity:.72}` : ''}
/* The sticker is gone but the send button still belongs to this theme: keep it
   on the accent fill instead of whatever the host paints on its own. */
${!present(5) ? `body[data-dct-theme] ${send}{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted);border-color:transparent}
body[data-dct-theme] ${send} svg{color:var(--dsw-alias-label-primary-inverted)}
body[data-dct-theme] ${send}:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
body[data-dct-theme] ${send}:disabled{opacity:.6}` : ''}
/* Scoped to the enabled theme so turning it off really restores the native colours. */
body[data-dct-theme] :is(${stop},${steer}){background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}
body[data-dct-theme] :is(${stop},${steer}):hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
body[data-dct-theme] ${steerGhost}{color:var(--dsw-alias-brand-primary)}
body[data-dct-theme] ${steerGhost}:hover:not(:disabled){color:var(--dsw-alias-button-primary-hover)}
/* The ask card's 「推荐」 marker is a label painted with the host's
   button-info-fill alias, and this theme maps that alias to the pale raised
   fill — the word came out near-white on its own tint. Give it the accent fill
   with the inverted label, like the send and stop controls above. The option
   line carries data-option-line; the label span and the badge span are its only
   children. (No backticks in this block: it sits inside the CSS template
   literal, where one would end the string.) */
body[data-dct-theme] [data-option-line]>span+span{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}
${present(0) ? `body[data-dct-stickers] button${role('newSession')}{height:48px}
body[data-dct-stickers] ${role('collapsed')} button${role('newSession')}{width:42px;height:42px}
body[data-dct-stickers] ${role('collapsed')} ${newIcon}::before{width:36px;height:36px}` : ''}
${present(2) ? `body[data-dct-stickers] button${role('add')}[aria-label="添加文件或调用指令"]{position:relative;width:32px;height:32px}
body[data-dct-stickers] button${role('add')}[aria-label="添加文件或调用指令"]::before{content:"";position:absolute;left:-16px;bottom:calc(100% + 8px);width:64px;height:64px;${sticker(2)};opacity:0;visibility:hidden}
body[data-dct-stickers] button${role('add')}[aria-label="添加文件或调用指令"]:not([aria-expanded="true"]):is(:hover,:focus-visible)::before{opacity:1;visibility:visible}
body[data-dct-stickers] ${role('card')}:has(${role('menu')} [role="listbox"]) button${role('add')}::before{opacity:0;visibility:hidden}` : ''}
${present(3) || present(4) ? `body[data-dct-stickers] button:is([aria-label="好的回答"],[aria-label="有问题的回答"]){width:28px;height:28px}` : ''}
${present(1) ? `body[data-dct-stickers] ${hello}{width:84px;height:84px;position:relative}
body[data-dct-stickers] ${hello} svg{display:none}
body[data-dct-stickers] ${hello}::before{content:"";position:absolute;inset:0;${sticker(1)}}` : ''}
.dct-button-preview{position:fixed;z-index:10000;width:80px;height:80px;padding:6px;box-sizing:content-box;background:var(--dsw-specific-menu);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.24);pointer-events:none}
.dct-button-preview[data-kind="bare"]{width:64px;height:64px;padding:0;background:none;border:0;border-radius:0;box-shadow:none}
.dct-button-preview[hidden],body:not([data-dct-stickers]) .dct-button-preview{display:none}
.dct-button-preview img{width:100%;height:100%;object-fit:contain}
@media(prefers-reduced-transparency:reduce){body[data-dct-art] ${sidebar}::before,body[data-dct-art] ${frame}::before,body[data-dct-art] ${role('rightbarCol')},body[data-dct-art] ${role('card')}:has(${role('input')}){background:var(--dsw-alias-bg-module-platform);backdrop-filter:none}}
/* Unplugged: the sidebar and the other glass layers go solid exactly like the
   reduced-transparency fallback, so a battery session never mixes frosted chrome
   with solid message panels. */
body[data-dct-battery][data-dct-art] ${sidebar}::before,body[data-dct-battery][data-dct-art] ${frame}::before,body[data-dct-battery][data-dct-art] ${role('rightbarCol')},body[data-dct-battery][data-dct-art] ${role('card')}:has(${role('input')}){background:var(--dsw-alias-bg-module-platform);backdrop-filter:none;-webkit-backdrop-filter:none}
@media(max-width:600px){body[data-dct-art],body[data-dct-art] ${frame}{background-position:70% center}${present(1) ? `body[data-dct-stickers] ${hello}{width:64px;height:64px}` : ''}${present(5) ? `body[data-dct-stickers] ${send}{width:84px}` : ''}}
`;
}

/** One decorative preview shared by both buttons. Delegation survives React
 * navigation; no button content, click handlers or disabled state is changed.
 * @param controller - theme controller supplying the live toggles.
 * @param stickerAt - `(index) => url`, read at show time so replaced artwork applies.
 * @returns a disposer removing the preview and every listener.
 */
export function installButtonPreviews(controller, stickerAt) {
  const preview=document.createElement('div');
  preview.className='dct-button-preview';preview.hidden=true;
  preview.setAttribute('aria-hidden','true');
  const image=document.createElement('img');image.alt='';preview.appendChild(image);
  document.body.appendChild(preview);
  const feedback='button:is([aria-label="好的回答"],[aria-label="有问题的回答"])';
  const selector=`button${role('newSession')},button${role('primary')}:is([aria-label^="发送"],[aria-label^="Send"]),${feedback}`;
  let active;
  const hide=()=>{preview.hidden=true;active=null;};
  const identify=target=>target instanceof Element?target.closest(selector):null;
  const show=event=>{
    const button=identify(event.target),state=controller.getSnapshot();
    if(!button||!state.enabled||!state.stickers)return;
    if(active===button&&!preview.hidden)return;
    active=button;
    // The message feedback stickers sit in a stacking context below the message
    // body, so their ::before was painted under the message card. Draw them on
    // the body-level layer instead: hover must cover the card above the button.
    const rated=button.matches(feedback),send=!rated&&button.matches(role('primary'));
    const url=stickerAt(rated?(button.matches('[aria-label="好的回答"]')?4:3):(send?5:0));
    // A deleted slot leaves the button on the host's own artwork: no preview.
    if(!url){hide();return;}
    image.src=url;
    preview.dataset.kind=rated?'bare':'framed';
    const rect=button.getBoundingClientRect(),size=rated?64:94;
    const left=rated?rect.left-18:(send?rect.right-size:rect.right+10);
    const top=rated?rect.top-size-8:(send?rect.top-size-10:rect.top+(rect.height-size)/2);
    preview.style.left=Math.max(8,Math.min(left,innerWidth-size-8))+'px';
    preview.style.top=Math.max(8,Math.min(top,innerHeight-size-8))+'px';
    preview.hidden=false;
  };
  const leave=event=>{if(active===identify(event.target)&&active!==identify(event.relatedTarget))hide();};
  document.addEventListener('pointerover',show,true);document.addEventListener('pointerout',leave,true);
  document.addEventListener('focusin',show,true);document.addEventListener('focusout',leave,true);
  document.addEventListener('scroll',hide,true);document.addEventListener('keydown',hide,true);
  window.addEventListener('resize',hide);window.addEventListener('blur',hide);
  const unsubscribe=controller.subscribe(hide);
  return()=>{unsubscribe();preview.remove();document.removeEventListener('pointerover',show,true);document.removeEventListener('pointerout',leave,true);document.removeEventListener('focusin',show,true);document.removeEventListener('focusout',leave,true);document.removeEventListener('scroll',hide,true);document.removeEventListener('keydown',hide,true);window.removeEventListener('resize',hide);window.removeEventListener('blur',hide);};
}

/** The host locale registry disallows overrides of existing namespaces. Change
 * only the verified hero text node, retaining React's element and restoring it
 * on disable/unload. Reconcile after navigation, host rerenders and copy edits.
 * @param controller - theme controller supplying the custom greeting.
 * @param defaultGreeting - the shipped greeting used when none is set.
 * @returns a disposer restoring every patched text node.
 */
export function installHeroCopy(controller, defaultGreeting) {
  const original = new Map();
  const selector = `${role('headline')}:has(${role('fishHitbox')}) ${role('titleGroup')}>span:first-child`;
  const patch = () => {
    const sentence = controller.getSnapshot().greeting || defaultGreeting;
    for (const el of document.querySelectorAll(selector)) {
      if (!original.has(el)) original.set(el,el.textContent);
      if (el.textContent !== sentence) el.textContent=sentence;
    }
    for (const el of original.keys()) if (!el.isConnected) original.delete(el);
  };
  const observer = new MutationObserver(patch);
  const previous = document.body.getAttribute('data-dct-personal');
  const sync = () => {
    observer.disconnect();
    const enabled=controller.getSnapshot().enabled;
    document.body.toggleAttribute('data-dct-personal',enabled);
    if (enabled) {patch();observer.observe(document.body,{subtree:true,childList:true,characterData:true});}
    else {for(const[el,text]of original)if(el.isConnected)el.textContent=text;original.clear();}
  };
  sync();
  const unsubscribe=controller.subscribe(sync);
  return () => {
    unsubscribe();observer.disconnect();
    for(const[el,text]of original)if(el.isConnected)el.textContent=text;
    original.clear();
    if(previous===null)document.body.removeAttribute('data-dct-personal');else document.body.setAttribute('data-dct-personal',previous);
  };
}
