const badge = document.getElementById('badge');
const hint = document.getElementById('rotate-hint');
const portrait = window.matchMedia('(orientation: portrait)');

// Scale the badge to 90% of the width, and also at most 90% of the height in landscape
function fit() {
  badge.style.transform = 'none';
  const w = badge.offsetWidth;
  const h = badge.offsetHeight;
  if (!w || !h) return;

  let scale = (window.innerWidth * 0.9) / w;
  if (!portrait.matches) {
    scale = Math.min(scale, (window.innerHeight * 0.9) / h);
  }
  badge.style.transform = 'scale(' + scale + ')';
}

// The badge loads asynchronously, so re-fit whenever its size changes
new ResizeObserver(fit).observe(badge);
window.addEventListener('resize', fit);
window.addEventListener('load', fit);
portrait.addEventListener('change', fit);

// Browsers don't allow forcing landscape, except via fullscreen on Android.
// Tapping the hint tries that; if it's unsupported, the animation still guides the user.
hint.addEventListener('click', async () => {
  try {
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock('landscape');
  } catch (e) {
    /* not supported (e.g. iOS), ignore */
  }
});

// Cursor-following tooltip (text comes from data-tip on the hovered element)
const tooltip = document.getElementById('tooltip');
const TIP_OFFSET = 14;

function moveTooltip(e) {
  const r = tooltip.getBoundingClientRect();
  let x = e.clientX + TIP_OFFSET;
  let y = e.clientY + TIP_OFFSET;
  // flip to the other side of the cursor near the viewport edges
  if (x + r.width > window.innerWidth) x = e.clientX - r.width - TIP_OFFSET;
  if (y + r.height > window.innerHeight) y = e.clientY - r.height - TIP_OFFSET;
  tooltip.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
}

document.querySelectorAll('[data-tip]').forEach((el) => {
  el.addEventListener('mouseenter', (e) => {
    tooltip.textContent = el.dataset.tip;
    tooltip.classList.add('visible');
    moveTooltip(e);
  });
  el.addEventListener('mousemove', moveTooltip);
  el.addEventListener('mouseleave', () => tooltip.classList.remove('visible'));
});
