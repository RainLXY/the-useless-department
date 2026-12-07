const millisecondsPerCharacter = 34;

export function motionAllowed() {
  return !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createIntroReveal(onReveal) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let active;

  function finish(restoreFocus = true) {
    if (!active) return false;
    const { paper, lines, frame } = active;
    cancelAnimationFrame(frame);
    delete paper.dataset.typing;
    for (const line of lines) line.visual.remove();
    active = undefined;
    if (restoreFocus) onReveal();
    return true;
  }

  function start(paper) {
    if (preference.matches) return;
    const lines = [...paper.querySelectorAll('.prologue-copy p')].map(paragraph => {
      const visual = document.createElement('span');
      visual.className = 'typed-line';
      visual.setAttribute('aria-hidden', 'true');
      paragraph.append(visual);
      return { text: paragraph.textContent, visual };
    });
    const characters = lines.reduce((count, line) => count + line.text.length, 0);
    paper.dataset.typing = '';
    active = { paper, lines, frame: 0 };
    const began = performance.now();

    function tick(now) {
      let remaining = Math.floor((now - began) / millisecondsPerCharacter);
      if (remaining >= characters) { finish(); return; }
      for (const { text, visual } of lines) {
        const visible = text.slice(0, Math.max(0, remaining));
        if (visual.dataset.text !== visible) visual.dataset.text = visible;
        remaining -= text.length;
      }
      active.frame = requestAnimationFrame(tick);
    }
    active.frame = requestAnimationFrame(tick);
  }

  preference.addEventListener('change', () => {
    if (preference.matches) finish();
  });
  return { start, finish };
}

// Leave a purely visual copy above the new screen. The live controls render immediately.
export function captureDeparture(element, boundary) {
  if (!element || typeof element.animate !== 'function' || !motionAllowed()) return;
  const box = element.getBoundingClientRect();
  const frame = boundary.getBoundingClientRect();
  const copy = element.cloneNode(true);
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  copy.querySelectorAll('[data-action]').forEach(node => node.removeAttribute('data-action'));
  copy.style.left = `${box.left - frame.left}px`;
  copy.style.top = `${box.top - frame.top}px`;
  copy.style.width = `${box.width}px`;
  copy.style.height = `${box.height}px`;
  return copy;
}

export function showDeparture(copy, container, kind, keyframes, timing) {
  if (!copy) return;
  const layer = document.createElement('div');
  layer.className = `departure-layer ${kind}`;
  layer.inert = true;
  layer.append(copy);
  container.append(layer);
  void copy.animate(keyframes, timing).finished.then(() => layer.remove(), () => layer.remove());
}

export function swapCast(cast, markup) {
  if (cast.dataset.actor === markup) return;
  cast.dataset.actor = markup;
  if (!markup) { cast.replaceChildren(); return; }
  const next = document.createElement('template');
  next.innerHTML = markup;
  const sprite = document.importNode(next.content.firstElementChild, true);
  if (!cast.firstElementChild) { cast.replaceChildren(sprite); return; }

  // A slower image from an earlier action must never overwrite the latest pose.
  void sprite.decode().then(() => {
    if (cast.isConnected && cast.dataset.actor === markup) cast.replaceChildren(sprite);
  }).catch(() => {});
}
