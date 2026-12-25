// The page's plumbing: a worker that can be stopped, a terminal, and files in and out.
'use strict';
const Kit = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Runs engine(msg) off the page. The program is re-sent whole each time, so
  // killing a runaway worker loses nothing.
  function engine(fn, ms = 2000) {
    const src = `const engine=(${fn})();onmessage=e=>{let r;try{r=engine(e.data)}catch(x){r={err:x&&x.say?x.say:'That broke something in me: '+x.message}}postMessage(r)}`;
    let w = null, local = null, done = null;
    const boot = () => {
      try { w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }
      catch { w = null; local = fn(); }
    };
    boot();
    return {
      run(msg) {
        if (!w) { // no workers here: the engine counts its own steps instead
          try { return Promise.resolve(local({ ...msg, budget: 3e6 })); }
          catch (x) { return Promise.resolve(x.budget ? { stopped: true } : { err: x.say || x.message }); }
        }
        return new Promise(res => {
          const end = r => { clearTimeout(t); done = null; res(r); };
          const kill = () => { w.terminate(); boot(); end({ stopped: true }); };
          const t = setTimeout(kill, ms);
          done = kill;
          w.onmessage = e => end(e.data);
          w.onerror = e => { e.preventDefault(); end({ err: e.message }); };
          w.postMessage(msg);
        });
      },
      stop() { if (done) done(); }
    };
  }

  const colour = words => {
    const re = new RegExp(`("[^"\\n]*"?)|(#[^\\n]*)|(-?\\b\\d[\\d.:%/-]*)|\\b(${words})\\b`, 'gi');
    return s => { let o = '', i = 0; for (const m of s.matchAll(re)) { o += esc(s.slice(i, m.index)); const c = m[1] ? 's' : m[2] ? 'c' : m[3] ? 'n' : 'k'; o += `<i class="${c}">${esc(m[0])}</i>`; i = m.index + m[0].length; } return o + esc(s.slice(i)); };
  };

  function term({ log, input, hi, run, more = () => false, stop }) {
    const ghost = document.createElement('pre'); ghost.className = 'ghost'; ghost.setAttribute('aria-hidden', 'true');
    input.before(ghost);
    const past = []; let at = 0, busy = false, typing = 0;
    const draw = () => { ghost.innerHTML = hi(input.value) + '\n'; input.style.height = 'auto'; input.style.height = input.scrollHeight + 'px'; };
    const down = () => { log.scrollTop = log.scrollHeight; };
    const print = (t, cls = 'out') => { const d = document.createElement('pre'); d.className = cls; if (cls === 'in') d.innerHTML = hi(t); else d.textContent = t; log.append(d); while (log.children.length > 200) log.firstChild.remove(); down(); return d; };
    async function go(text) {
      text = text.replace(/\s+$/, ''); if (!text.trim() || busy) return;
      busy = true; past.push(text); at = past.length; print(text, 'in'); input.value = ''; draw();
      document.body.classList.add('busy');
      try { await run(text); } finally { busy = false; document.body.classList.remove('busy'); down(); }
    }
    input.addEventListener('input', () => { typing++; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { if (more(input.value)) return; e.preventDefault(); go(input.value); }
      else if (e.key === 'ArrowUp' && !input.value.slice(0, input.selectionStart).includes('\n') && at > 0) { e.preventDefault(); input.value = past[--at]; draw(); }
      else if (e.key === 'ArrowDown' && !input.value.slice(input.selectionStart).includes('\n') && at < past.length) { e.preventDefault(); input.value = past[++at] || ''; draw(); }
      else if (e.key === 'Escape' && stop) stop();
    });
    log.parentElement.addEventListener('click', e => { if (!String(getSelection()) && !e.target.closest('button')) input.focus({ preventScroll: true }); });
    async function type(src) { // samples type themselves in, then run
      const me = ++typing;
      if (!calm) for (let i = 0; i < src.length; i += Math.max(1, src.length / 45 | 0)) { if (typing !== me) return; input.value = src.slice(0, i); draw(); down(); await new Promise(r => setTimeout(r, 14)); }
      if (typing !== me) return; await go(src);
    }
    draw();
    return { print, go, type, clear() { log.textContent = ''; }, past };
  }

  async function copy(text, btn) {
    const was = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy it'; }
    setTimeout(() => { btn.textContent = was; }, 1400);
  }

  // Files. Inside another page (a preview) the parent is asked to save instead.
  const inside = window.parent !== window;
  function save(name, text, btn) {
    const was = btn.textContent, say = t => { btn.textContent = t; setTimeout(() => { btn.textContent = was; }, 1600); };
    if (!inside) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return say('Saved'); }
    const ch = new MessageChannel(); ch.port1.onmessage = e => say(e.data ? 'Saved' : 'Use Copy here'); parent.postMessage({ save: name, text }, '*', [ch.port2]);
  }
  function open(accept, got) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && i.files[0].text().then(t => got(t, i.files[0].name)); i.click(); }
  function drop(el, got) { el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('over'); }); el.addEventListener('dragleave', () => el.classList.remove('over')); el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) f.text().then(t => got(t, f.name)); }); }

  // The strip on top: home, and every other language on the shelf.
  if (typeof SHELF !== 'undefined') {
    const here = location.pathname.split('/').at(-2), nav = document.createElement('nav'); nav.className = 'strip'; nav.setAttribute('aria-label', SITE.name);
    nav.innerHTML = `<a class="home" href="../" data-go="">${esc(SITE.name)}</a>` + SHELF.map(l => `<a href="../${l.id}/" data-go="${l.id}"${l.id === here ? ` aria-current="page" style="background:${l.color};color:${l.ink}"` : ''}>${esc(l.name)}</a>`).join('');
    if (inside) nav.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); parent.postMessage({ go: a.dataset.go }, '*'); } });
    document.body.prepend(nav); const on = nav.querySelector('[aria-current]'); if (on) nav.scrollLeft = on.offsetLeft - 90;
  }

  // The last program, kept in this browser only.
  const keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { } return null; };

  // A program fits in its own link, so sharing needs no server.
  const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const link = o => location.origin + location.pathname + '#' + pack(o);
  const fromLink = () => { try { return location.hash.length > 8 ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))) : null; } catch { return null; } };
  return { esc, calm, engine, colour, term, copy, save, open, drop, keep, link, fromLink, inside };
})();
