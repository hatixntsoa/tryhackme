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
  placeTips();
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

// Touch devices: always-visible tooltips, positioned relative to the scaled badge
const touchUI = window.matchMedia('(hover: none), (pointer: coarse)');
const tipProfile = document.getElementById('tip-profile');
const tipWriteup = document.getElementById('tip-writeup');
const writeupIcon = document.querySelector('.writeup-btn svg');

tipProfile.textContent = document.querySelector('.card-link').dataset.tip;
tipWriteup.textContent = document.querySelector('.writeup-btn').dataset.tip;

// Profile picture geometry as fractions of the badge box (measured from the desktop render)
const PIC_LEFT = 0.42;   // left edge of the picture
const PIC_MID_Y = 0.337; // vertical center of the picture
const TIP_GAP = 15;      // px between a tooltip and what it points at

function placeTips() {
  if (!touchUI.matches) return;
  const b = badge.getBoundingClientRect();

  // Card tooltip: left of the profile picture, vertically centered on it
  const p = tipProfile.getBoundingClientRect();
  const px = b.left + b.width * PIC_LEFT - p.width - TIP_GAP;
  const py = b.top + b.height * PIC_MID_Y - p.height / 2;
  tipProfile.style.transform = 'translate(' + px + 'px, ' + py + 'px)';
  tipProfile.classList.add('placed');

  // Writeup tooltip: left of the pen icon, vertically centered on it
  const i = writeupIcon.getBoundingClientRect();
  const w = tipWriteup.getBoundingClientRect();
  const wx = Math.max(4, i.left - w.width - TIP_GAP);
  const wy = i.top + i.height / 2 - w.height / 2;
  tipWriteup.style.transform = 'translate(' + wx + 'px, ' + wy + 'px)';
  tipWriteup.classList.add('placed');
}

touchUI.addEventListener('change', placeTips);
