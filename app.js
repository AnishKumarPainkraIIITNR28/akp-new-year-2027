import * as THREE from "three";

const PUBLIC_SITE_URL = "https://anishkumarpainkraiiitnr28.github.io/akp-new-year-2027/";

const ALLOWED_OCCASIONS = new Set([
  "Happy New Year 2027",
  "Cheers to 2027",
  "Welcome 2027",
  "Golden 2027"
]);

const QUOTES_2027 = {
  en: [
    "May 2027 bring bright mornings, bold breakthroughs, steady health, and joyful celebrations with the people who matter most.",
    "Here is to a sparkling 2027 filled with clear vision, rewarding hard work, and moments that light up every season.",
    "Wishing you a vibrant 2027—new opportunities, stronger bonds, and happiness that lasts well beyond the countdown.",
    "May every month of 2027 shine with peace, energy, and proud milestones."
  ],
  hi: [
    "नव वर्ष 2027 आपके जीवन में नई रोशनी, उत्तम स्वास्थ्य, सफलता और अपनों के साथ ढेर सारी खुशियाँ लेकर आए।",
    "2027 की हार्दिक शुभकामनाएँ—हर दिन नई उमंग, स्पष्ट लक्ष्य और यादगार पलों से जगमगाता रहे।",
    "आशा है नया साल 2027 आपके सपनों को नई उड़ान दे और घर-परिवार में सुख-शांति व समृद्धि बनी रहे।",
    "2027 के हर पल में खुशियों की फुलझड़ियाँ और तरक्की की नई शुरुआत हो।"
  ]
};

const PALETTES = {
  "palette-emerald": {
    bg1: "#091d16",
    bg2: "#194534",
    accent: "#f3c65f",
    bright: "#ffe08a",
    text: "#fbf8f1",
    muted: "#c9d6cf",
    sparks: ["#ffe08a", "#f3c65f", "#ff8fab", "#7dd3fc", "#4ade80", "#ffffff"]
  },
  "palette-crimson": {
    bg1: "#240a0f",
    bg2: "#591622",
    accent: "#f7c552",
    bright: "#ffe399",
    text: "#fffaf5",
    muted: "#e5c9ce",
    sparks: ["#ffe399", "#f7c552", "#fb7185", "#38bdf8", "#fde047", "#ffffff"]
  },
  "palette-cobalt": {
    bg1: "#091524",
    bg2: "#173459",
    accent: "#eab64c",
    bright: "#ffd982",
    text: "#f8fafc",
    muted: "#c5d3e6",
    sparks: ["#ffd982", "#eab64c", "#38bdf8", "#f472b6", "#4ade80", "#ffffff"]
  },
  "palette-sunset": {
    bg1: "#241008",
    bg2: "#592713",
    accent: "#f9be4a",
    bright: "#ffe08c",
    text: "#fff9f2",
    muted: "#e6cfc2",
    sparks: ["#ffe08a", "#f9be4a", "#fb923c", "#fde047", "#7dd3fc", "#ffffff"]
  }
};

let lang = "en";
let quoteIdx = 0;
let photoSrc = "";

const $ = (id) => document.getElementById(id);

function sanitizeText(raw, maxLen) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function showToast(msg) {
  $("statusToast").textContent = msg;
  setTimeout(() => {
    if ($("statusToast").textContent === msg) $("statusToast").textContent = "";
  }, 2800);
}

function updateCountdown() {
  const target = new Date("2027-01-01T00:00:00").getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    $("countdownText").textContent = "Happy 2027!";
    return;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  $("countdownText").textContent = `${days}d ${hours}h ${mins}m left`;
}

function renderBackgroundNames(fromName, toName) {
  const layer = $("bgNameLayer");
  layer.replaceChildren();

  const phraseA = `${toName}  •  ${fromName}  •  2027  •  `;
  const phraseB = `${fromName}  •  ${toName}  •  2027  •  `;

  const tracks = [
    { cls: "bg-name-track row-a", text: phraseA.repeat(3) },
    { cls: "bg-name-track row-b", text: phraseB.repeat(3) },
    { cls: "bg-name-track row-c", text: phraseA.repeat(3) }
  ];

  for (const item of tracks) {
    const div = document.createElement("div");
    div.className = item.cls;
    div.textContent = item.text;
    layer.appendChild(div);
  }
}

function syncPreview() {
  const from = sanitizeText($("inputFrom").value, 36) || "ANISH KUMAR PAINKRA";
  const to = sanitizeText($("inputTo").value, 36) || "SAMEER LAKRA";
  const occ = ALLOWED_OCCASIONS.has($("inputOccasion").value)
    ? $("inputOccasion").value
    : "Happy New Year 2027";
  const theme = Object.prototype.hasOwnProperty.call(PALETTES, $("inputTheme").value)
    ? $("inputTheme").value
    : "palette-emerald";
  const msg = sanitizeText($("inputMessage").value, 220) || QUOTES_2027[lang][0];

  $("cardFrom").textContent = from;
  $("cardTo").textContent = to;
  $("cardHeading").textContent = occ;
  $("cardMessage").textContent = msg;
  document.body.className = theme;
  renderBackgroundNames(from.toUpperCase(), to.toUpperCase());
}

/* ============================================================
   IN-CARD CRACKERS & SPARKS (EVERY 2 SECONDS INSIDE #cardPreview)
   ============================================================ */
const cardCanvas = $("cardCrackerCanvas");
const cardCtx = cardCanvas.getContext("2d");
let cardSparks = [];
let cardSparkFrame = null;
const MAX_SPARKS = 220;

function resizeCardCanvas() {
  const card = $("cardPreview");
  if (!card) return;
  cardCanvas.width = card.clientWidth;
  cardCanvas.height = card.clientHeight;
}
window.addEventListener("resize", resizeCardCanvas);
resizeCardCanvas();

function burstInsideCard(relX, relY) {
  if (document.hidden) return;
  resizeCardCanvas();
  const pal = PALETTES[$("inputTheme").value] || PALETTES["palette-emerald"];
  const w = cardCanvas.width || 400;
  const h = cardCanvas.height || 560;

  const cx = typeof relX === "number" ? relX : w * (0.2 + Math.random() * 0.6);
  const cy = typeof relY === "number" ? relY : h * (0.22 + Math.random() * 0.48);

  const count = 36;
  for (let i = 0; i < count; i++) {
    if (cardSparks.length >= MAX_SPARKS) break;
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 1.5 + Math.random() * 4.0;
    cardSparks.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.7,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.015,
      radius: 1.8 + Math.random() * 2.1,
      streak: i % 3 === 0,
      color: pal.sparks[i % pal.sparks.length]
    });
  }

  if (!cardSparkFrame) {
    cardSparkFrame = requestAnimationFrame(renderCardSparks);
  }
}

function renderCardSparks() {
  cardCtx.clearRect(0, 0, cardCanvas.width, cardCanvas.height);
  cardSparks = cardSparks.filter((s) => s.alpha > 0.02);

  for (const s of cardSparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.075;
    s.vx *= 0.982;
    s.alpha -= s.decay;

    cardCtx.save();
    cardCtx.globalAlpha = Math.max(0, s.alpha);
    cardCtx.strokeStyle = s.color;
    cardCtx.fillStyle = s.color;

    if (s.streak) {
      cardCtx.lineWidth = 2;
      cardCtx.beginPath();
      cardCtx.moveTo(s.x, s.y);
      cardCtx.lineTo(s.x - s.vx * 2.4, s.y - s.vy * 2.4);
      cardCtx.stroke();
    } else {
      cardCtx.beginPath();
      cardCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      cardCtx.fill();
    }
    cardCtx.restore();
  }

  if (cardSparks.length > 0) {
    cardSparkFrame = requestAnimationFrame(renderCardSparks);
  } else {
    cardCtx.clearRect(0, 0, cardCanvas.width, cardCanvas.height);
    cardSparkFrame = null;
  }
}

function startEveryTwoSecCrackers() {
  burstInsideCard();
  setInterval(() => {
    burstInsideCard();
  }, 2000);
}

/* ============================================================
   WELL-FRAMED 3D BOY REMOVING '6' IN 2026 AND PLACING '7' -> 2027
   ============================================================ */
let threeScene, threeCamera, threeRenderer;
let boyGroup, boyHead, legL, legR, armR;
let digit6Mesh, digit7Mesh, held7Mesh;
let swapAnimStart = null;
let swapActive = false;
let inCardBurstFired = false;

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function makeDigitTexture(char, fgColor, bgColor, borderColor) {
  const c = document.createElement("canvas");
  c.width = 180;
  c.height = 220;
  const ctx = c.getContext("2d");

  ctx.fillStyle = bgColor;
  roundRectPath(ctx, 12, 12, 156, 196, 28);
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = fgColor;
  ctx.font = "900 132px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(char, 90, 116);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initThreeBoyStage() {
  const mount = $("threeBoyMount");
  if (!mount) return;
  const w = Math.max(280, mount.clientWidth || 390);
  const h = mount.clientHeight || 170;

  try {
    threeScene = new THREE.Scene();
    threeCamera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    threeCamera.position.set(0.15, 0.35, 5.6);

    threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    threeRenderer.setSize(w, h);
    threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(threeRenderer.domElement);
  } catch {
    return;
  }

  threeScene.add(new THREE.AmbientLight(0xffffff, 1.45));

  const keyLight = new THREE.DirectionalLight(0xffe08a, 1.8);
  keyLight.position.set(3, 5, 6);
  threeScene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.9);
  rimLight.position.set(-4, 2, -3);
  threeScene.add(rimLight);

  const tileGeo = new THREE.BoxGeometry(0.66, 0.86, 0.18);
  const spacing = 0.74;
  const baseX = -0.65;

  const goldTileMat = new THREE.MeshStandardMaterial({
    map: makeDigitTexture("2", "#ffe08a", "#143528", "#f3c65f"),
    roughness: 0.35
  });

  const d2a = new THREE.Mesh(tileGeo, goldTileMat);
  const d0 = new THREE.Mesh(
    tileGeo,
    new THREE.MeshStandardMaterial({ map: makeDigitTexture("0", "#ffe08a", "#143528", "#f3c65f"), roughness: 0.35 })
  );
  const d2b = new THREE.Mesh(
    tileGeo,
    new THREE.MeshStandardMaterial({ map: makeDigitTexture("2", "#ffe08a", "#143528", "#f3c65f"), roughness: 0.35 })
  );

  d2a.position.set(baseX, 0.18, 0);
  d0.position.set(baseX + spacing, 0.18, 0);
  d2b.position.set(baseX + spacing * 2, 0.18, 0);
  threeScene.add(d2a, d0, d2b);

  const slotX = baseX + spacing * 3;

  digit6Mesh = new THREE.Mesh(
    tileGeo,
    new THREE.MeshStandardMaterial({
      map: makeDigitTexture("6", "#fb7185", "#2a1219", "#fb7185"),
      roughness: 0.35,
      transparent: true,
      opacity: 1
    })
  );
  digit6Mesh.position.set(slotX, 0.18, 0);
  threeScene.add(digit6Mesh);

  digit7Mesh = new THREE.Mesh(
    tileGeo,
    new THREE.MeshStandardMaterial({
      map: makeDigitTexture("7", "#ffe08a", "#143528", "#f3c65f"),
      roughness: 0.32,
      emissive: 0xf3c65f,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0
    })
  );
  digit7Mesh.position.set(slotX, 1.15, 0.12);
  threeScene.add(digit7Mesh);

  boyGroup = new THREE.Group();
  boyGroup.position.set(-2.35, -0.58, 0.35);
  boyGroup.scale.setScalar(0.95);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbd38d, roughness: 0.55 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });

  boyHead = new THREE.Group();
  boyHead.position.set(0, 1.02, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), skinMat);
  boyHead.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.set(0, 0.03, -0.02);
  hair.rotation.x = -0.18;
  boyHead.add(hair);

  const eyeGeo = new THREE.SphereGeometry(0.04, 12, 12);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.11, 0.02, 0.29);
  eyeR.position.set(0.11, 0.02, 0.29);
  boyHead.add(eyeL, eyeR);
  boyGroup.add(boyHead);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.68, 20), hoodieMat);
  torso.position.set(0, 0.42, 0);
  boyGroup.add(torso);

  legL = new THREE.Group();
  legL.position.set(-0.14, 0.08, 0);
  const legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.56, 14), pantsMat);
  legLMesh.position.set(0, -0.28, 0);
  legL.add(legLMesh);
  boyGroup.add(legL);

  legR = new THREE.Group();
  legR.position.set(0.14, 0.08, 0);
  const legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.56, 14), pantsMat);
  legRMesh.position.set(0, -0.28, 0);
  legR.add(legRMesh);
  boyGroup.add(legR);

  armR = new THREE.Group();
  armR.position.set(0.34, 0.66, 0.06);
  const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.48, 12), skinMat);
  armMesh.position.set(0.15, 0.08, 0.1);
  armMesh.rotation.z = -0.8;
  armR.add(armMesh);

  held7Mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.56, 0.14),
    new THREE.MeshStandardMaterial({
      map: makeDigitTexture("7", "#ffe08a", "#143528", "#f3c65f"),
      roughness: 0.35
    })
  );
  held7Mesh.position.set(0.36, 0.28, 0.2);
  armR.add(held7Mesh);
  boyGroup.add(armR);

  threeScene.add(boyGroup);

  window.addEventListener("resize", () => {
    const nw = Math.max(280, mount.clientWidth || 390);
    const nh = mount.clientHeight || 170;
    threeCamera.aspect = nw / nh;
    threeCamera.updateProjectionMatrix();
    threeRenderer.setSize(nw, nh);
  });

  requestAnimationFrame(renderThreeFrame);
}

function triggerThreeSixToSeven() {
  if (!boyGroup) return;
  swapAnimStart = performance.now();
  swapActive = true;
  inCardBurstFired = false;
  $("yearLiveReadout").textContent = "Replacing 6 → 7";

  const slotX = -0.65 + 0.74 * 3;
  boyGroup.position.set(-2.35, -0.58, 0.35);
  boyHead.rotation.y = 0;
  armR.rotation.z = 0;
  legL.rotation.x = 0;
  legR.rotation.x = 0;
  held7Mesh.visible = true;
  digit6Mesh.visible = true;
  digit7Mesh.visible = true;

  digit6Mesh.position.set(slotX, 0.18, 0);
  digit6Mesh.rotation.set(0, 0, 0);
  digit6Mesh.material.opacity = 1;

  digit7Mesh.position.set(slotX, 1.15, 0.12);
  digit7Mesh.rotation.set(0, 0, 0);
  digit7Mesh.material.opacity = 0;
}

function renderThreeFrame(now) {
  requestAnimationFrame(renderThreeFrame);
  if (!threeRenderer || !threeScene || !threeCamera) return;

  const t = now * 0.001;
  const slotX = -0.65 + 0.74 * 3;
  const startX = -2.35;
  const stopX = 0.4;

  if (swapActive && swapAnimStart !== null) {
    const elapsed = (now - swapAnimStart) / 1000;

    if (elapsed < 1.15) {
      const p = elapsed / 1.15;
      const ease = 1 - Math.pow(1 - p, 2);
      boyGroup.position.x = startX + ease * (stopX - startX);
      boyGroup.position.y = -0.58 + Math.abs(Math.sin(t * 11)) * 0.06;
      legL.rotation.x = Math.sin(t * 11) * 0.5;
      legR.rotation.x = -Math.sin(t * 11) * 0.5;
    } else if (elapsed < 1.75) {
      const p = (elapsed - 1.15) / 0.6;
      boyGroup.position.y = -0.58;
      legL.rotation.x *= 0.85;
      legR.rotation.x *= 0.85;
      armR.rotation.z = Math.sin(p * Math.PI) * 0.5;

      digit6Mesh.position.x = slotX + p * 0.65;
      digit6Mesh.position.y = 0.18 + p * 0.85;
      digit6Mesh.rotation.z = -p * 1.1;
      digit6Mesh.material.opacity = Math.max(0, 1 - p * 1.2);
    } else if (elapsed < 2.25) {
      const p = (elapsed - 1.75) / 0.5;
      const bounce = 1 - Math.pow(1 - p, 3);
      held7Mesh.visible = false;
      digit6Mesh.visible = false;
      digit6Mesh.material.opacity = 0;
      digit7Mesh.material.opacity = Math.min(1, p * 1.6);
      digit7Mesh.position.y = 1.15 - bounce * 0.97;
      digit7Mesh.position.z = 0.12 - bounce * 0.12;
      $("yearLiveReadout").textContent = "2027 Ready";

      if (!inCardBurstFired && p > 0.55) {
        inCardBurstFired = true;
        burstInsideCard(cardCanvas.width * 0.72, cardCanvas.height * 0.2);
      }
    } else if (elapsed < 3.35) {
      const p = (elapsed - 2.25) / 1.1;
      const ease = p * p * (3 - 2 * p);
      boyGroup.position.x = stopX + (startX - stopX) * ease;
      boyGroup.position.y = -0.58 + Math.abs(Math.sin(t * 11)) * 0.06 * (1 - p);
      legL.rotation.x = Math.sin(t * 11) * 0.5 * (1 - p);
      legR.rotation.x = -Math.sin(t * 11) * 0.5 * (1 - p);
      armR.rotation.z *= 0.88;
    } else {
      swapActive = false;
      boyGroup.position.set(startX, -0.58, 0.35);
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armR.rotation.z = 0;
      held7Mesh.visible = false;
      digit6Mesh.visible = false;
      digit6Mesh.material.opacity = 0;
      digit7Mesh.position.y = 0.18;
      digit7Mesh.position.z = 0;
      digit7Mesh.material.opacity = 1;
    }
  } else if (boyGroup) {
    boyGroup.position.x = startX;
    boyGroup.position.y = -0.58 + Math.sin(t * 2.6) * 0.032;
    armR.rotation.z = Math.sin(t * 4.2) * 0.12;
    boyHead.rotation.y = Math.sin(t * 2.2) * 0.14;
    digit7Mesh.rotation.y = Math.sin(t * 1.8) * 0.12;
  }

  threeRenderer.render(threeScene, threeCamera);
}

function initCardTilt() {
  const card = $("cardPreview");
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${nx * 5}deg) rotateX(${-ny * 5}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
  });
}

/* Compact URL-Safe Encoding for Short Links */
function encodePayload(obj) {
  const jsonStr = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(jsonStr);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodePayload(token) {
  if (!token || token.length > 1600) return null;
  try {
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getBaseSiteUrl() {
  const trimmed = PUBLIC_SITE_URL.trim();
  if (trimmed && /^https:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/+$/, "") + "/";
  }
  return `${window.location.origin}${window.location.pathname}`;
}

function makeShortShareUrl() {
  const currentMsg = sanitizeText($("inputMessage").value, 220) || QUOTES_2027[lang][0];
  const isDefaultQuote = currentMsg === QUOTES_2027.en[0] || currentMsg === QUOTES_2027.hi[0];

  const payload = {
    f: sanitizeText($("inputFrom").value, 36) || "ANISH KUMAR PAINKRA",
    t: sanitizeText($("inputTo").value, 36) || "SAMEER LAKRA",
    o: ALLOWED_OCCASIONS.has($("inputOccasion").value)
      ? $("inputOccasion").value
      : "Happy New Year 2027",
    p: Object.prototype.hasOwnProperty.call(PALETTES, $("inputTheme").value)
      ? $("inputTheme").value
      : "palette-emerald"
  };

  if (!isDefaultQuote) {
    payload.m = currentMsg;
  }

  return `${getBaseSiteUrl()}#c=${encodePayload(payload)}`;
}

function applyCardData(data, showEnvelope = false) {
  const from = sanitizeText(data.f, 36) || "ANISH KUMAR PAINKRA";
  const to = sanitizeText(data.t, 36) || "SAMEER LAKRA";
  const occ = ALLOWED_OCCASIONS.has(data.o) ? data.o : "Happy New Year 2027";
  const pal = Object.prototype.hasOwnProperty.call(PALETTES, data.p) ? data.p : "palette-emerald";
  const msg = sanitizeText(data.m, 220) || QUOTES_2027[lang][0];

  $("inputFrom").value = from;
  $("inputTo").value = to;
  $("inputOccasion").value = occ;
  $("inputTheme").value = pal;
  $("inputMessage").value = msg;

  syncPreview();

  if (showEnvelope) {
    $("envelopeSender").textContent = from;
    $("envelopeOverlay").classList.remove("hidden");
    $("createNewBtn").classList.remove("hidden");
  }
}

function loadFromHashOrQuery() {
  const hash = window.location.hash || "";
  if (hash.startsWith("#c=")) {
    const parsed = decodePayload(hash.slice(3));
    if (parsed) {
      applyCardData(parsed, true);
      return;
    }
  }

  const q = new URLSearchParams(window.location.search);
  if (q.has("from") || q.has("occ") || q.has("msg")) {
    applyCardData(
      {
        f: q.get("from") || "ANISH KUMAR PAINKRA",
        t: q.get("to") || "SAMEER LAKRA",
        o: q.get("occ") || "Happy New Year 2027",
        p: q.get("pal") || "palette-emerald",
        m: q.get("msg") || QUOTES_2027.en[0]
      },
      true
    );
    return;
  }

  $("inputMessage").value = QUOTES_2027.en[0];
  syncPreview();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + " ";
    if (ctx.measureText(test).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + " ";
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}

async function exportHdCard() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  const pal = PALETTES[$("inputTheme").value] || PALETTES["palette-emerald"];

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, pal.bg1);
  grad.addColorStop(1, pal.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = pal.bright;
  ctx.font = "italic bold 54px Georgia, serif";
  ctx.textAlign = "center";
  const bgLabel = `${$("cardTo").textContent.toUpperCase()} • ${$("cardFrom").textContent.toUpperCase()}`;
  for (let row = 220; row <= 1220; row += 250) {
    ctx.fillText(bgLabel, 540, row);
  }
  ctx.restore();

  for (let i = 0; i < 42; i++) {
    const sx = 95 + ((i * 197) % 890);
    const sy = 115 + ((i * 283) % 1120);
    ctx.fillStyle = pal.sparks[i % pal.sparks.length];
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(52, 52, 976, 1246);

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 68, 944, 1214);

  ctx.textAlign = "center";

  ctx.fillStyle = pal.accent;
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("✦ 3D 2026 → 2027 ✦", 540, 138);

  let yPos = 265;

  if (photoSrc) {
    const img = new Image();
    img.src = photoSrc;
    await new Promise((r) => {
      img.onload = r;
      img.onerror = r;
    });
    if (img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(540, 260, 96, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, 444, 164, 192, 192);
      ctx.restore();

      ctx.strokeStyle = pal.bright;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(540, 260, 98, 0, Math.PI * 2);
      ctx.stroke();

      yPos = 420;
    }
  }

  ctx.fillStyle = pal.muted;
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("FOR", 540, yPos);

  const nameGrad = ctx.createLinearGradient(220, yPos + 45, 860, yPos + 45);
  nameGrad.addColorStop(0, "#ffe08a");
  nameGrad.addColorStop(0.35, "#ff8fab");
  nameGrad.addColorStop(0.7, "#7dd3fc");
  nameGrad.addColorStop(1, "#fde047");

  ctx.fillStyle = nameGrad;
  ctx.font = "bold 68px Georgia, serif";
  ctx.fillText($("cardTo").textContent.toUpperCase(), 540, yPos + 65);

  ctx.fillStyle = pal.bright;
  ctx.font = "italic bold 62px Georgia, serif";
  ctx.fillText($("cardHeading").textContent, 540, yPos + 160);

  ctx.fillStyle = pal.text;
  ctx.font = "36px system-ui, sans-serif";
  wrapText(ctx, $("cardMessage").textContent, 540, yPos + 245, 840, 54);

  ctx.fillStyle = pal.muted;
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText("WITH WARM WISHES FROM", 540, 1085);

  ctx.fillStyle = nameGrad;
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText($("cardFrom").textContent.toUpperCase(), 540, 1142);

  ctx.fillStyle = pal.accent;
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("AKP • 2027", 540, 1225);

  const link = document.createElement("a");
  link.download = `AKP-2027-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("HD 2027 card saved!");
}

["inputFrom", "inputTo", "inputMessage"].forEach((id) => {
  $(id).addEventListener("input", syncPreview);
});
["inputOccasion", "inputTheme"].forEach((id) => {
  $(id).addEventListener("change", () => {
    syncPreview();
    burstInsideCard();
  });
});

document.querySelectorAll(".lang-chip[data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".lang-chip[data-lang]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    lang = btn.dataset.lang === "hi" ? "hi" : "en";
    quoteIdx = 0;
    $("inputMessage").value = QUOTES_2027[lang][quoteIdx];
    syncPreview();
  });
});

$("shuffleQuoteBtn").addEventListener("click", () => {
  const list = QUOTES_2027[lang];
  quoteIdx = (quoteIdx + 1) % list.length;
  $("inputMessage").value = list[quoteIdx];
  syncPreview();
});

$("inputPhoto").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
    showToast("Please choose an image under 5 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== "string" || !reader.result.startsWith("data:image/")) return;
    photoSrc = reader.result;
    $("cardPhoto").src = photoSrc;
    $("photoContainer").classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

$("replayAnimBtn").addEventListener("click", triggerThreeSixToSeven);

$("openCardBtn").addEventListener("click", () => {
  $("envelopeOverlay").classList.add("hidden");
  triggerThreeSixToSeven();
  burstInsideCard();
});

$("createNewBtn").addEventListener("click", () => {
  window.history.replaceState({}, "", window.location.pathname);
  $("envelopeOverlay").classList.add("hidden");
  $("createNewBtn").classList.add("hidden");
  triggerThreeSixToSeven();
});

$("copyLinkBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(makeShortShareUrl());
    showToast("Short link copied!");
  } catch {
    showToast("Copy failed—copy from address bar.");
  }
});

$("whatsappBtn").addEventListener("click", () => {
  const from = $("cardFrom").textContent;
  const to = $("cardTo").textContent;
  const title = $("cardHeading").textContent;
  const url = makeShortShareUrl();
  const text = `✦ *${title}* for *${to}* from *${from}*! Open here:\n${url}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
});

$("downloadBtn").addEventListener("click", exportHdCard);

$("resetBtn").addEventListener("click", () => {
  $("inputFrom").value = "ANISH KUMAR PAINKRA";
  $("inputTo").value = "SAMEER LAKRA";
  $("inputOccasion").selectedIndex = 0;
  $("inputTheme").selectedIndex = 0;
  $("inputPhoto").value = "";
  photoSrc = "";
  $("photoContainer").classList.add("hidden");
  quoteIdx = 0;
  $("inputMessage").value = QUOTES_2027[lang][0];
  syncPreview();
  triggerThreeSixToSeven();
  showToast("Card reset.");
});

updateCountdown();
setInterval(updateCountdown, 30000);
initThreeBoyStage();
initCardTilt();
loadFromHashOrQuery();
triggerThreeSixToSeven();
startEveryTwoSecCrackers();
