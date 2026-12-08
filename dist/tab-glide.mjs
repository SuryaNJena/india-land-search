// One selection surface that glides between tab buttons.
export function mountTabGlide(nav, activeSelector, {variant = 'fill', thickness = 3} = {}) {
  const glide = document.createElement('span');
  glide.className = 'tab-glide';
  glide.dataset.variant = variant;
  glide.setAttribute('aria-hidden', 'true');
  nav.prepend(glide);
  let frame = 0;
  let ready = false;

  function place() {
    frame = 0;
    if (!nav.isConnected) return;
    const active = nav.querySelector(activeSelector);
    if (!active || !active.offsetParent || !active.getClientRects().length) {
      glide.classList.remove('visible');
      return;
    }
    const x = active.offsetLeft;
    const y = active.offsetTop;
    const width = active.offsetWidth;
    const height = active.offsetHeight;
    glide.style.setProperty('--tab-x', `${x}px`);
    glide.style.setProperty('--tab-y', `${variant === 'underline' ? y + height - thickness : y}px`);
    glide.style.setProperty('--tab-w', `${width}px`);
    glide.style.setProperty('--tab-h', `${variant === 'underline' ? thickness : height}px`);
    glide.classList.add('visible');
    if (!ready) requestAnimationFrame(() => { ready = true; glide.classList.add('ready'); });
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  }

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
  observer?.observe(nav);
  addEventListener('resize', schedule);
  document.fonts?.ready.then(schedule).catch(() => {});

  return {
    place,
    schedule,
    destroy() {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      removeEventListener('resize', schedule);
      glide.remove();
    }
  };
}
