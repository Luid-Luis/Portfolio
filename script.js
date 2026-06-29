const qs = (s, root = document) => root.querySelector(s);
const qsa = (s, root = document) => [...root.querySelectorAll(s)];

const header = qs("[data-header]");
const navToggle = qs("[data-nav-toggle]");
const mobileNav = qs("[data-mobile-nav]");
const year = qs("[data-year]");
const cursor = qs(".cursor-glow");

year.textContent = new Date().getFullYear();

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
}, { passive: true });

navToggle.addEventListener("click", () => {
  document.body.classList.toggle("nav-open");
});

qsa(".mobile-nav a").forEach(link => {
  link.addEventListener("click", () => document.body.classList.remove("nav-open"));
});

if (cursor && matchMedia("(pointer: fine)").matches) {
  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let tx = x;
  let ty = y;

  window.addEventListener("pointermove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
  }, { passive: true });

  const animateCursor = () => {
    x += (tx - x) * 0.13;
    y += (ty - y) * 0.13;
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    requestAnimationFrame(animateCursor);
  };
  animateCursor();
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

qsa(".reveal").forEach(el => revealObserver.observe(el));

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count || 0);
    const duration = target > 1000 ? 1500 : 950;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * ease);
      el.textContent = target > 999 ? value.toLocaleString("de-CH") : value;
      if (p < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
    countObserver.unobserve(el);
  });
}, { threshold: 0.4 });

qsa("[data-count]").forEach(el => countObserver.observe(el));

qsa("[data-tilt]").forEach(card => {
  if (!matchMedia("(pointer: fine)").matches) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = py * -8;
    const ry = px * 9;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0)";
  });
});

qsa(".magnetic").forEach(el => {
  if (!matchMedia("(pointer: fine)").matches) return;

  el.addEventListener("mousemove", (e) => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
    el.style.transform = `translate(${x}px, ${y}px)`;
  });

  el.addEventListener("mouseleave", () => {
    el.style.transform = "translate(0, 0)";
  });
});

const canvas = qs("#noiseCanvas");
const ctx = canvas.getContext("2d", { alpha: true });

function drawNoise() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  const w = canvas.width;
  const h = canvas.height;
  const image = ctx.createImageData(w, h);
  const data = image.data;

  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 18;
  }
  ctx.putImageData(image, 0, 0);
}

drawNoise();
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(drawNoise, 150);
});

let last = 0;
function loopNoise(now) {
  if (now - last > 220) {
    drawNoise();
    last = now;
  }
  requestAnimationFrame(loopNoise);
}
requestAnimationFrame(loopNoise);

const stage = qs("[data-parallax-stage]");
if (stage && matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (e) => {
    const x = (e.clientX / innerWidth - 0.5);
    const y = (e.clientY / innerHeight - 0.5);
    qsa(".floating-pill, .orb", stage).forEach((el, i) => {
      const speed = (i + 1) * 6;
      el.style.translate = `${x * speed}px ${y * speed}px`;
    });
  }, { passive: true });
}


// V3: Fit each live iframe as a desktop viewport inside the card.
// This prevents mobile layouts, scrollbars and cracked/cropped previews.
function fitWebsitePreviews() {
  document.querySelectorAll("[data-iframe-viewport]").forEach((viewport) => {
    const iframe = viewport.querySelector("iframe.preview-frame");
    if (!iframe) return;

    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const frameW = window.innerWidth <= 640 ? 1366 : 1440;
    const frameH = window.innerWidth <= 640 ? 860 : 920;

    // cover the available preview area without showing blank space
    const scale = Math.max(vw / frameW, vh / frameH);
    viewport.style.setProperty("--preview-scale", scale.toFixed(4));
  });
}

window.addEventListener("load", fitWebsitePreviews);
window.addEventListener("resize", () => requestAnimationFrame(fitWebsitePreviews));

if ("ResizeObserver" in window) {
  const previewObserver = new ResizeObserver(() => fitWebsitePreviews());
  document.querySelectorAll("[data-iframe-viewport]").forEach((el) => previewObserver.observe(el));
}
