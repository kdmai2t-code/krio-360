// ---------- Hover-zone state (body.in-playground / .in-viewer 토글) ----------
(() => {
  const clearTrails = () => {
    document.querySelectorAll('img.cursor-trail.fly').forEach(t => t.classList.remove('fly'));
  };
  const pg = document.getElementById('playground');
  if (pg) {
    pg.addEventListener('pointerenter', () => {
      document.body.classList.add('in-playground');
      clearTrails();  // 진입 시 떠 있던 발자국 즉시 제거 (나갈 때 몰아 나오는 것 방지)
    });
    pg.addEventListener('pointerleave', () => document.body.classList.remove('in-playground'));
  }
  const viewer = document.getElementById('viewer360');
  if (viewer) {
    viewer.addEventListener('pointerenter', () => {
      document.body.classList.add('in-viewer');
      clearTrails();
    });
    viewer.addEventListener('pointerleave', () => document.body.classList.remove('in-viewer'));
  }
})();

// ---------- Cursor Trail (555.png 파티클) ----------
(() => {
  if (matchMedia('(hover: none)').matches) return;
  const POOL_SIZE = 6;
  const THROTTLE  = 340;  // ms — 더 드물게 스폰
  const MIN_MOVE  = 36;   // px — 최소 이동 거리 있어야 스폰
  const trails = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    const img = document.createElement('img');
    img.src = '555.png';
    img.alt = '';
    img.draggable = false;
    img.className = 'cursor-trail';
    document.body.appendChild(img);
    trails.push(img);
  }
  let idx = 0, last = 0, lastX = 0, lastY = 0;
  window.addEventListener('pointermove', (e) => {
    if (document.body.classList.contains('in-playground')) return; // playground에선 발자국 안 만듦
    if (document.body.classList.contains('in-viewer')) return;      // 360° 흰상자 안에서도 안 만듦
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) < MIN_MOVE) return;
    if (now - last < THROTTLE) return;
    last = now; lastX = e.clientX; lastY = e.clientY;

    const t = trails[idx];
    idx = (idx + 1) % POOL_SIZE;
    // 자연스럽게: 약한 가로 흔들림 + 중력으로 살짝 아래로 떨어짐
    const driftX = (Math.random() - 0.5) * 22;
    const driftY = 18 + Math.random() * 14;          // always downward
    t.style.setProperty('--dx', driftX.toFixed(1) + 'px');
    t.style.setProperty('--dy', driftY.toFixed(1) + 'px');
    t.style.setProperty('--r',  (Math.random() * 24 - 12).toFixed(1) + 'deg');
    t.style.left = e.clientX + 'px';
    t.style.top  = e.clientY + 'px';
    t.classList.remove('fly');
    void t.offsetWidth;
    t.classList.add('fly');
  }, { passive: true });
})();

// ---------- Custom Cursor & Glow ----------
const glow = document.getElementById('cursorGlow');
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let gx = mx, gy = my;

window.addEventListener('pointermove', (e) => {
  mx = e.clientX; my = e.clientY;
  document.body.style.setProperty('--mx', mx + 'px');
  document.body.style.setProperty('--my', my + 'px');
});

(function animateGlow() {
  gx += (mx - gx) * 0.12;
  gy += (my - gy) * 0.12;
  if (glow) {
    glow.style.left = gx + 'px';
    glow.style.top = gy + 'px';
  }
  requestAnimationFrame(animateGlow);
})();

// hover state on interactive elements
document.querySelectorAll('a, button, input, .drag-item, .slider, .switch').forEach((el) => {
  el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
});

// ---------- Theme Toggle ----------
document.getElementById('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('light');
  showToast(document.body.classList.contains('light') ? '라이트 모드 활성화' : '다크 모드 활성화');
});

// ---------- Ripple Effect ----------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ripple]');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
});

// ---------- Magnetic Buttons ----------
document.querySelectorAll('.magnetic').forEach((btn) => {
  btn.addEventListener('pointermove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
  });
  btn.addEventListener('pointerleave', () => {
    btn.style.transform = '';
  });
});

// ---------- 3D Tilt ----------
document.querySelectorAll('.tilt').forEach((card) => {
  const depth = parseFloat(card.dataset.depth) || 0.08;
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = -y * 12;
    const ry = x * 12;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    card.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    card.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
});

// ---------- Nav Indicator ----------
const navLinks = document.querySelectorAll('#navLinks a');
const indicator = document.getElementById('navIndicator');

function moveIndicator(target) {
  if (!target || !indicator) return;
  const parent = target.parentElement.parentElement;
  const parentRect = parent.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  indicator.style.left = (rect.left - parentRect.left) + 'px';
  indicator.style.width = rect.width + 'px';
  indicator.style.opacity = 1;
}

const activeLink = document.querySelector('#navLinks a.active');
if (activeLink) {
  // wait a tick for layout
  requestAnimationFrame(() => moveIndicator(activeLink));
}

navLinks.forEach((link) => {
  link.addEventListener('pointerenter', () => moveIndicator(link));
  link.addEventListener('click', (e) => {
    navLinks.forEach((l) => l.classList.remove('active'));
    link.classList.add('active');
  });
});

document.getElementById('navLinks').addEventListener('pointerleave', () => {
  const active = document.querySelector('#navLinks a.active');
  if (active) moveIndicator(active);
});

window.addEventListener('resize', () => {
  const active = document.querySelector('#navLinks a.active');
  if (active) moveIndicator(active);
});

// ---------- Reveal on Scroll ----------
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ---------- Counter Animation ----------
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.target);
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target).toString();
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    statObserver.unobserve(el);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.stat-num').forEach((el) => statObserver.observe(el));

// ---------- Section Scroll Spy ----------
const sections = ['home', 'features', 'stats', 'playground', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
window.addEventListener('scroll', () => {
  const y = window.scrollY + window.innerHeight / 3;
  let activeId = sections[0]?.id;
  for (const s of sections) {
    if (s.offsetTop <= y) activeId = s.id;
  }
  const newActive = document.querySelector(`#navLinks a[href="#${activeId}"]`);
  const oldActive = document.querySelector('#navLinks a.active');
  if (newActive && newActive !== oldActive) {
    navLinks.forEach((l) => l.classList.remove('active'));
    newActive.classList.add('active');
    moveIndicator(newActive);
  }
}, { passive: true });

// ---------- Playground widgets (removed) ----------
const hueSlider = document.getElementById('hueSlider');   // may be null
const hueValue  = document.getElementById('hueValue');
if (hueSlider) {
  hueSlider.addEventListener('input', () => {
    document.documentElement.style.setProperty('--hue', hueSlider.value);
    hueValue.textContent = hueSlider.value;
  });
}

// ---------- Concept Cards Carousel ----------
const conceptCards = document.querySelectorAll('#conceptCards .concept-card');
const conceptDots = document.querySelectorAll('#conceptDots .dot');
let conceptActive = 1; // start with middle card (22)
let conceptTimer;
const CONCEPT_INTERVAL = 3200;

function setConceptActive(idx) {
  conceptActive = ((idx % 3) + 3) % 3;
  conceptCards.forEach((card, i) => {
    const rel = (i - conceptActive + 3) % 3;
    // rel: 0=active(center), 1=right, 2=left
    card.classList.remove('active', 'left', 'right');
    if (rel === 0) card.classList.add('active');
    else if (rel === 1) card.classList.add('right');
    else card.classList.add('left');
  });
  conceptDots.forEach((d, i) => d.classList.toggle('active', i === conceptActive));
}

function nextConcept() {
  setConceptActive(conceptActive + 1);
}

function startConceptAuto() {
  clearInterval(conceptTimer);
  conceptTimer = setInterval(nextConcept, CONCEPT_INTERVAL);
}
function stopConceptAuto() {
  clearInterval(conceptTimer);
}

conceptCards.forEach((card, i) => {
  card.addEventListener('click', () => {
    setConceptActive(i);
    startConceptAuto();
  });
});
conceptDots.forEach((dot, i) => {
  dot.addEventListener('click', () => {
    setConceptActive(i);
    startConceptAuto();
  });
});

const conceptContainer = document.getElementById('conceptCards');
if (conceptContainer) {
  conceptContainer.addEventListener('pointerenter', stopConceptAuto);
  conceptContainer.addEventListener('pointerleave', startConceptAuto);
}

if (conceptCards.length) {
  setConceptActive(1);
  startConceptAuto();
}

// ---------- CTA Form ----------
document.getElementById('ctaForm').addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('구독해주셔서 감사합니다!');
  e.target.reset();
});

document.getElementById('ctaBtn').addEventListener('click', () => {
  document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
});

// ---------- Toast ----------
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');
let toastTimer;
function showToast(msg) {
  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---------- Parallax on hero floating cards ----------
const floatingCards = document.querySelectorAll('.floating-cards .float-card');
window.addEventListener('pointermove', (e) => {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;
  floatingCards.forEach((card) => {
    const depth = parseFloat(card.dataset.depth) || 0.04;
    card.style.setProperty('--px', `${dx * depth * 60}px`);
    card.style.setProperty('--py', `${dy * depth * 60}px`);
  });
});

// ---------- Background blobs follow scroll ----------
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  document.querySelectorAll('.blob').forEach((blob, i) => {
    blob.style.transform = `translateY(${y * (0.05 + i * 0.03)}px)`;
  });
}, { passive: true });

// ---------- m1~m4 호버 인터랙션 (커서 트래킹 + 3D 틸트) ----------
(() => {
  const cards = document.querySelectorAll('.m-card');
  if (!cards.length) return;

  cards.forEach((card) => {
    const img = card.querySelector('img');

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;   // 0..1
      const py = (e.clientY - rect.top) / rect.height;
      // glow position
      card.style.setProperty('--mxc', (px * 100) + '%');
      card.style.setProperty('--myc', (py * 100) + '%');
      // 3D tilt — max ±8deg
      const rx = (0.5 - py) * 10;
      const ry = (px - 0.5) * 12;
      card.style.transform =
        `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.02)`;
      // parallax image shift
      if (img) {
        const tx = (px - 0.5) * 8;
        const ty = (py - 0.5) * 8;
        img.style.transform = `translate(${tx}px, ${ty}px) scale(1.08)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
      if (img) img.style.transform = '';
    });

    card.addEventListener('click', () => {
      card.classList.add('m-pulse');
      setTimeout(() => card.classList.remove('m-pulse'), 500);
    });
  });
})();

// ---------- Dino Spotlight (playground 숨김 공룡) ----------
(() => {
  const playground = document.getElementById('playground');
  const dinoLayer  = playground && playground.querySelector('.dino-hunt');
  if (!playground || !dinoLayer) return;

  // 10초마다 dino1 ↔ dino2 cross-fade
  const dinos = Array.from(dinoLayer.querySelectorAll('.dino'));
  if (dinos.length > 1) {
    let idx = dinos.findIndex(d => d.classList.contains('active'));
    if (idx < 0) { dinos[0].classList.add('active'); idx = 0; }
    setInterval(() => {
      dinos[idx].classList.remove('active');
      idx = (idx + 1) % dinos.length;
      dinos[idx].classList.add('active');
    }, 10000);
  }

  let tx = -300, ty = -300;   // target (raw mouse, relative to playground)
  let cx = -300, cy = -300;   // current (eased)

  function onMove(e) {
    const rect = playground.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // only track if pointer is inside playground (with small padding)
    if (x < -40 || y < -40 || x > rect.width + 40 || y > rect.height + 40) {
      tx = -300; ty = -300;
    } else {
      tx = x; ty = y;
    }
  }
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerleave', () => { tx = -300; ty = -300; });

  (function tick() {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    dinoLayer.style.setProperty('--dx', cx + 'px');
    dinoLayer.style.setProperty('--dy', cy + 'px');
    requestAnimationFrame(tick);
  })();
})();

// ---------- 360° Product Viewer ----------
(() => {
  const viewer = document.getElementById('viewer360');
  if (!viewer) return;

  const stage   = document.getElementById('viewerStage');
  const frames  = Array.from(stage.querySelectorAll('.frame'));
  const dots    = Array.from(document.querySelectorAll('#viewerDots .vdot'));
  const ringEl  = document.getElementById('viewerRing');
  const degEl   = document.getElementById('viewerDeg');
  const total   = frames.length;        // 4 frames → each frame = 90°
  const step    = 360 / total;

  let angle      = 0;       // 0..360
  let dragging   = false;
  let lastX      = 0;
  let velocity   = 0;       // deg/frame, used for inertia
  let autoSpin   = true;    // idle auto-rotation
  let idleTimer  = null;
  const SENSITIVITY = 0.6;  // deg per px

  function setAngle(a) {
    angle = ((a % 360) + 360) % 360;
    const idx = Math.round(angle / step) % total;
    frames.forEach((f, i) => f.classList.toggle('active', i === idx));
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    if (ringEl) ringEl.style.setProperty('--deg', angle.toFixed(0) + 'deg');
    if (degEl)  degEl.textContent = Math.round(angle) + '°';
  }

  function tick() {
    if (!dragging) {
      if (Math.abs(velocity) > 0.05) {
        setAngle(angle + velocity);
        velocity *= 0.94;
      } else if (autoSpin) {
        setAngle(angle + 0.18);
      }
    }
    requestAnimationFrame(tick);
  }
  tick();

  function resumeAutoSpin() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { autoSpin = true; }, 1800);
  }

  viewer.addEventListener('pointerdown', (e) => {
    dragging = true;
    autoSpin = false;
    velocity = 0;
    lastX    = e.clientX;
    viewer.setPointerCapture(e.pointerId);
    viewer.classList.add('grabbing', 'touched');
  });

  viewer.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    const delta = dx * SENSITIVITY;
    velocity = delta * 0.6;
    setAngle(angle + delta);
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    viewer.classList.remove('grabbing');
    try { viewer.releasePointerCapture(e.pointerId); } catch (_) {}
    resumeAutoSpin();
  }
  viewer.addEventListener('pointerup', endDrag);
  viewer.addEventListener('pointercancel', endDrag);
  viewer.addEventListener('pointerleave', endDrag);

  dots.forEach((d, i) => {
    d.addEventListener('click', () => {
      autoSpin = false;
      velocity = 0;
      const target = i * step;
      const diff = ((target - angle + 540) % 360) - 180;
      const start = angle;
      const dur = 420;
      const t0 = performance.now();
      (function anim(now) {
        const p = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        setAngle(start + diff * ease);
        if (p < 1) requestAnimationFrame(anim);
        else resumeAutoSpin();
      })(t0);
      viewer.classList.add('touched');
    });
  });

  viewer.tabIndex = 0;
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { autoSpin = false; setAngle(angle - 8); resumeAutoSpin(); }
    if (e.key === 'ArrowRight') { autoSpin = false; setAngle(angle + 8); resumeAutoSpin(); }
  });

  setAngle(0);
})();

// ---------- Konami-ish: press 'g' for surprise hue shift ----------
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'g') {
    const newHue = Math.floor(Math.random() * 360);
    document.documentElement.style.setProperty('--hue', newHue);
    if (hueSlider) hueSlider.value = newHue;
    if (hueValue)  hueValue.textContent = newHue;
    showToast(`색조가 ${newHue}°로 변경되었습니다`);
  }
});
