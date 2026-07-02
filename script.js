const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

document.body.classList.add("age-locked");

const ageGate = qs("[data-age-gate]");
const ageYes = qs("[data-age-yes]");
const ageNo = qs("[data-age-no]");
const ageMessage = qs("[data-age-message]");

function unlockAgeGate() {
  ageGate.classList.add("is-hidden");
  document.body.classList.remove("age-locked");
}

if (localStorage.getItem("chilloutAgeOk") === "yes") {
  unlockAgeGate();
}

ageYes?.addEventListener("click", () => {
  localStorage.setItem("chilloutAgeOk", "yes");
  unlockAgeGate();
});

ageNo?.addEventListener("click", () => {
  ageMessage.textContent = "Спасибо за честность. Вход в Chillout строго 21+.";
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

qsa("[data-reveal]").forEach((el, index) => {
  el.style.setProperty("--reveal-delay", el.dataset.delay || (index % 4).toString());
  revealObserver.observe(el);
});

const statusEl = qs("[data-status]");

function updateStatus() {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const current = hour + minute / 60;
  const isOpen = current >= 12 || current < 2;
  statusEl.textContent = isOpen ? "Открыто сейчас" : "Закрыто сейчас";
  statusEl.classList.toggle("is-closed", !isOpen);
}

updateStatus();
setInterval(updateStatus, 60 * 1000);

const cursor = qs(".cursor");
const cursorDot = qs(".cursor__dot");
const cursorRing = qs(".cursor__ring");
const cursorText = qs("[data-cursor-text]");
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const ring = { x: pointer.x, y: pointer.y };

window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  cursor?.classList.add("is-visible");
  if (cursorDot) cursorDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;
});

window.addEventListener("pointerleave", () => cursor?.classList.remove("is-visible"));

function animateCursor() {
  ring.x += (pointer.x - ring.x) * 0.14;
  ring.y += (pointer.y - ring.y) * 0.14;
  if (cursorRing) cursorRing.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateCursor);
}

animateCursor();

qsa("a, button, .menu-row, [data-cursor-label]").forEach((el) => {
  el.addEventListener("pointerenter", () => {
    const isButton = el.matches("button, .button");
    cursor.classList.toggle("is-button", isButton);
    cursor.classList.toggle("is-link", !isButton);
    cursorText.textContent = el.dataset.cursorLabel || (isButton ? "OPEN" : "VIEW");
  });
  el.addEventListener("pointerleave", () => {
    cursor.classList.remove("is-button", "is-link");
    cursorText.textContent = "";
  });
});

qsa("[data-cursor-label]").forEach((section) => {
  section.addEventListener("pointerenter", () => {
    cursorText.textContent = section.dataset.cursorLabel;
  });
});

qsa(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
  });
  button.addEventListener("pointerleave", () => {
    button.style.transform = "";
  });
});

const preview = qs("[data-menu-preview]");
let previewX = pointer.x;
let previewY = pointer.y;

qsa(".menu-row").forEach((row) => {
  const showPreview = () => {
    preview.style.backgroundImage = `url("${row.dataset.preview}")`;
    preview.classList.add("is-visible");
    cursorText.textContent = "🍸 МИКС";
  };
  const hidePreview = (event) => {
    if (event?.relatedTarget && row.contains(event.relatedTarget)) return;
    preview.classList.remove("is-visible");
  };
  row.addEventListener("pointerenter", showPreview);
  row.addEventListener("pointerover", showPreview);
  row.addEventListener("pointerleave", hidePreview);
  row.addEventListener("pointerout", hidePreview);
});

function animatePreview() {
  previewX += (pointer.x + 130 - previewX) * 0.16;
  previewY += (pointer.y - 20 - previewY) * 0.16;
  if (preview) preview.style.transform = `translate(${previewX}px, ${previewY}px) translate(-50%, -50%) scale(${preview.classList.contains("is-visible") ? 1 : 0.82}) rotate(-4deg)`;
  requestAnimationFrame(animatePreview);
}

animatePreview();

const zoneCopy = {
  soft: {
    kicker: "Мягкая посадка",
    title: "Для неспешного вечера",
    text: "Глубокие диваны, приглушенный свет и лучший ракурс на дымную атмосферу зала."
  },
  bar: {
    kicker: "Барная стойка",
    title: "Для первого коктейля",
    text: "Ближе к бармену, ледяным шейкерам и янтарному свечению стойки."
  },
  private: {
    kicker: "Приватная зона",
    title: "Для своего круга",
    text: "Больше тишины, плотнее свет и посадка, где разговор остается только вашим."
  }
};

const zoneTitle = qs("[data-zone-title]");
const zoneText = qs("[data-zone-text]");
const zoneKicker = qs("[data-zone-kicker]");

qsa("[data-zone]").forEach((zone) => {
  const setZone = () => {
    qsa("[data-zone]").forEach((item) => item.classList.remove("is-active"));
    zone.classList.add("is-active");
    const data = zoneCopy[zone.dataset.zone];
    zoneKicker.textContent = data.kicker;
    zoneTitle.textContent = data.title;
    zoneText.textContent = data.text;
  };
  zone.addEventListener("pointerenter", setZone);
  zone.addEventListener("focus", setZone);
  zone.addEventListener("click", setZone);
});

qs("[data-booking-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    "Здравствуйте! Хочу забронировать стол в Chillout.",
    `Имя: ${data.get("name")}`,
    `Телефон: ${data.get("phone")}`,
    `Дата и время: ${data.get("date")}`,
    `Гостей: ${data.get("guests")}`,
    "Подтверждаю, что гостям есть 21+."
  ].join("\n");
  window.open(`https://wa.me/77083103486?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

const canvas = qs("[data-smoke]");
const ctx = canvas?.getContext("2d");
const particles = [];

function resizeSmoke() {
  if (!canvas) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(canvas.offsetWidth * ratio);
  canvas.height = Math.floor(canvas.offsetHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function seedSmoke() {
  particles.length = 0;
  const count = Math.floor(Math.min(window.innerWidth, 1400) / 28);
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: window.innerHeight * (0.55 + Math.random() * 0.5),
      r: 70 + Math.random() * 170,
      speed: 0.08 + Math.random() * 0.18,
      drift: -0.16 + Math.random() * 0.32,
      hue: Math.random() > 0.5 ? "184, 85, 255" : "241, 189, 116",
      alpha: 0.015 + Math.random() * 0.035
    });
  }
}

function drawSmoke() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
  particles.forEach((p) => {
    p.y -= p.speed;
    p.x += p.drift + Math.sin(p.y * 0.006) * 0.18;
    if (p.y < -p.r) {
      p.y = canvas.offsetHeight + p.r;
      p.x = Math.random() * canvas.offsetWidth;
    }
    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    gradient.addColorStop(0, `rgba(${p.hue}, ${p.alpha})`);
    gradient.addColorStop(0.48, `rgba(${p.hue}, ${p.alpha * 0.48})`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawSmoke);
}

resizeSmoke();
seedSmoke();
drawSmoke();
window.addEventListener("resize", () => {
  resizeSmoke();
  seedSmoke();
});
