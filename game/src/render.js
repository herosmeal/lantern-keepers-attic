// Paints the attic, the character, the hotspots, the dialogue bar and the inventory
// strip onto a 1280x720 canvas, scaled to the window. Everything is drawn with plain
// canvas shapes and gradients — no images, no network — so the picture a screenshot
// takes is exactly the game itself. The scene is staged in layers: wall and floor,
// window sky, furniture, the character, the lantern's light, then the interface.
import { FIELD, FONT, UI_FONT, HOTSPOTS, ITEMS, PALETTE, TITLE, SUBTITLE, TITLE_HINT, END_TITLE, END_HINT } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE };

/** A four-point glint, the kind of sparkle that says "click me". */
function glint(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  // Fixed star positions and dust motes, drawn from the seed so every run agrees.
  const stars = [];
  for (let i = 0; i < 26; i += 1) stars.push({ x: 225 + random() * 150, y: 80 + random() * 150, r: 0.8 + random() * 1.6 });
  const motes = [];
  for (let i = 0; i < 40; i += 1) motes.push({ x: 60 + random() * 1160, y: 40 + random() * 480, r: 0.7 + random() * 1.4, a: 0.08 + random() * 0.16 });
  // The bookshelf and the star chart are laid out once, from the same seed: drawing
  // them from a live random each frame would make the books shiver.
  const bookColors = [PALETTE.bookRed, PALETTE.bookBlue, PALETTE.bookGreen, PALETTE.bookGold, '#7a4a6e', '#b06a2e'];
  const books = [];
  for (let s = 0; s < 4; s += 1) {
    const y = [150, 250, 350, 450][s];
    let x = 66;
    let i = 0;
    while (x < 228) {
      const w = 14 + random() * 12;
      const h = 52 + random() * 22;
      books.push({ x, y, w: Math.min(w, 236 - x), h, color: bookColors[(s * 3 + i) % bookColors.length] });
      x += w + 3;
      i += 1;
    }
  }
  const chartStars = [];
  for (let i = 0; i < 9; i += 1) {
    chartStars.push({ x: -40 + (i % 3) * 38 + random() * 8, y: -52 + Math.floor(i / 3) * 24 + random() * 6 });
  }

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }

  function drawWall() {
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, 0, FIELD.width, 430);
    // Horizontal planks with a little shade variation each, like old painted wood.
    for (let y = 0; y < 430; y += 43) {
      ctx.fillStyle = (y / 43) % 2 === 0 ? PALETTE.wallLight : PALETTE.wall;
      ctx.fillRect(0, y, FIELD.width, 41);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, y + 41, FIELD.width, 2);
    }
    // Sloped roof beams.
    ctx.fillStyle = PALETTE.beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(430, 0);
    ctx.lineTo(120, 120);
    ctx.lineTo(0, 120);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1280, 0);
    ctx.lineTo(850, 0);
    ctx.lineTo(1160, 120);
    ctx.lineTo(1280, 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(0, 0, FIELD.width, 10);
  }

  function drawFloor() {
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 430, FIELD.width, 130);
    for (let x = 0; x < FIELD.width; x += 107) {
      ctx.fillStyle = (x / 107) % 2 === 0 ? PALETTE.floor : PALETTE.floorDark;
      ctx.fillRect(x, 430, 105, 130);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x + 105, 430, 2, 130);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 430, FIELD.width, 4);
  }

  function drawWindow() {
    const cx = 300;
    const cy = 155;
    const r = 95;
    const sky = ctx.createRadialGradient(cx - 20, cy - 25, 10, cx, cy, r);
    sky.addColorStop(0, PALETTE.sky);
    sky.addColorStop(1, PALETTE.skyDeep);
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    for (const s of stars) {
      ctx.fillStyle = 'rgba(244,232,200,0.9)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // The moon, low and fat over the rooftops.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx + 42, cy - 38, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(43,58,94,0.5)';
    ctx.beginPath();
    ctx.arc(cx + 36, cy - 42, 6, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy - 32, 4, 0, Math.PI * 2);
    ctx.fill();
    // Rooftops at the bottom of the round window.
    ctx.fillStyle = '#141a2e';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + 55);
    ctx.lineTo(cx - 40, cy + 10);
    ctx.lineTo(cx + 10, cy + 55);
    ctx.lineTo(cx + 55, cy + 20);
    ctx.lineTo(cx + r, cy + 60);
    ctx.lineTo(cx + r, cy + r);
    ctx.lineTo(cx - r, cy + r);
    ctx.closePath();
    ctx.fill();
    // The round frame and its crossbars.
    ctx.strokeStyle = PALETTE.beam;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  function drawBookshelf() {
    ctx.fillStyle = PALETTE.shelf;
    ctx.fillRect(56, 120, 188, 440);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(56, 120, 188, 10);
    const shelves = [150, 250, 350, 450];
    for (let s = 0; s < shelves.length; s += 1) {
      const y = shelves[s];
      ctx.fillStyle = PALETTE.beam;
      ctx.fillRect(56, y, 188, 12);
    }
    for (const b of books) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y - b.h, b.w, b.h);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(b.x, b.y - b.h, b.w, 4);
    }
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(56, 548, 188, 12);
  }

  function drawOilFlask(state) {
    if (state.hasOil) return; // Once taken, the shelf shows an empty ring of dust.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(154, 326, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae7a';
    ctx.beginPath();
    ctx.moveTo(140, 326);
    ctx.quadraticCurveTo(136, 292, 148, 282);
    ctx.lineTo(148, 272);
    ctx.lineTo(160, 272);
    ctx.lineTo(160, 282);
    ctx.quadraticCurveTo(172, 292, 168, 326);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(146, 266, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(144, 292, 5, 26);
  }

  function drawDesk(state) {
    ctx.fillStyle = PALETTE.shelf;
    ctx.fillRect(1000, 400, 240, 18);
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(1012, 418, 14, 142);
    ctx.fillRect(1214, 418, 14, 142);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(1000, 400, 240, 4);
    // A stack of letters and an inkwell on the desk.
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(1160, 392);
    ctx.rotate(-0.06);
    ctx.fillRect(-28, -5, 56, 10);
    ctx.rotate(0.12);
    ctx.fillRect(-26, 4, 52, 9);
    ctx.restore();
    ctx.fillStyle = '#2b2b40';
    ctx.fillRect(1128, 378, 16, 22);
    if (!state.hasKey) drawKey(1066, 396);
  }

  function drawKey(x, y) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(x + 8, y - 2, 34, 5);
    ctx.fillRect(x + 32, y + 2, 6, 12);
    ctx.fillRect(x + 40, y + 2, 6, 9);
    glint(ctx, x - 6, y - 8, 7, 'rgba(255,240,180,0.95)');
  }

  function drawLantern(state) {
    // The chain from the beam.
    ctx.strokeStyle = '#1c1712';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(644, 36);
    ctx.lineTo(644, 92);
    ctx.stroke();
    // The hanging storm lantern.
    ctx.fillStyle = PALETTE.lanternMetal;
    ctx.fillRect(626, 92, 36, 10);
    ctx.beginPath();
    ctx.moveTo(622, 102);
    ctx.lineTo(666, 102);
    ctx.lineTo(660, 182);
    ctx.lineTo(628, 182);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = state.lanternLit ? '#ffe9b0' : '#3a3f4a';
    ctx.fillRect(630, 110, 28, 62);
    ctx.strokeStyle = PALETTE.lanternMetal;
    ctx.lineWidth = 3;
    ctx.strokeRect(630, 110, 28, 62);
    ctx.fillStyle = PALETTE.lanternMetal;
    ctx.fillRect(620, 182, 48, 10);
    ctx.fillRect(638, 192, 12, 8);
    if (state.lanternLit) {
      // The flame, and the warm pool of light it throws.
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.moveTo(644, 122);
      ctx.quadraticCurveTo(652, 138, 644, 158);
      ctx.quadraticCurveTo(636, 138, 644, 122);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath();
      ctx.moveTo(644, 136);
      ctx.quadraticCurveTo(649, 146, 644, 156);
      ctx.quadraticCurveTo(639, 146, 644, 136);
      ctx.fill();
    } else {
      glint(ctx, 660, 118, 6, 'rgba(255,240,180,0.8)');
    }
  }

  function drawLanternLight(state) {
    if (!state.lanternLit) return;
    const glow = ctx.createRadialGradient(644, 150, 20, 644, 150, 420);
    glow.addColorStop(0, 'rgba(255,184,77,0.34)');
    glow.addColorStop(0.5, 'rgba(255,184,77,0.12)');
    glow.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
  }

  function drawChest(state) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(900, 556, 120, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.chest;
    roundRect(ctx, 788, 458, 224, 102, 10);
    ctx.fill();
    ctx.fillStyle = '#7d5230';
    ctx.beginPath();
    ctx.moveTo(788, 468);
    ctx.quadraticCurveTo(900, 428, 1012, 468);
    ctx.lineTo(1012, 500);
    ctx.quadraticCurveTo(900, 462, 788, 500);
    ctx.closePath();
    ctx.fill();
    // Brass bands and the lock.
    ctx.fillStyle = PALETTE.chestBand;
    ctx.fillRect(820, 440, 12, 120);
    ctx.fillRect(968, 440, 12, 120);
    ctx.fillRect(788, 500, 224, 8);
    ctx.beginPath();
    ctx.arc(900, 496, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(900, 494, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(897, 496, 6, 10);
    if (state.chestOpen) {
      // The lid thrown back, and the star chart rising out of it.
      ctx.fillStyle = '#7d5230';
      ctx.beginPath();
      ctx.moveTo(788, 468);
      ctx.quadraticCurveTo(900, 428, 1012, 468);
      ctx.lineTo(1012, 440);
      ctx.quadraticCurveTo(900, 398, 788, 440);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#efe3c2';
      ctx.save();
      ctx.translate(900, 420);
      ctx.rotate(-0.08);
      ctx.fillRect(-52, -64, 104, 78);
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 2;
      ctx.strokeRect(-52, -64, 104, 78);
      ctx.fillStyle = '#33526e';
      for (const s of chartStars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(51,82,110,0.7)';
      ctx.beginPath();
      ctx.moveTo(-38, -50);
      ctx.lineTo(0, -28);
      ctx.lineTo(38, -48);
      ctx.moveTo(0, -28);
      ctx.lineTo(-2, -4);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawMilo() {
    // Milo, the lantern keeper: green cloak, wide-brimmed hat, boots, one hand raised
    // toward the lantern as if he has just lit it — or is about to.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(526, 462, 52, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cloak.
    ctx.fillStyle = PALETTE.miloCloak;
    ctx.beginPath();
    ctx.moveTo(500, 452);
    ctx.quadraticCurveTo(492, 380, 508, 348);
    ctx.lineTo(544, 348);
    ctx.quadraticCurveTo(560, 380, 552, 452);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#35593f';
    ctx.beginPath();
    ctx.moveTo(500, 452);
    ctx.lineTo(508, 348);
    ctx.lineTo(520, 348);
    ctx.lineTo(514, 452);
    ctx.closePath();
    ctx.fill();
    // Boots.
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(502, 448, 18, 12);
    ctx.fillRect(532, 448, 18, 12);
    // Raised right arm, pointing at the lantern.
    ctx.strokeStyle = PALETTE.miloCloak;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(548, 366);
    ctx.lineTo(576, 336);
    ctx.stroke();
    ctx.fillStyle = PALETTE.miloSkin;
    ctx.beginPath();
    ctx.arc(578, 334, 7, 0, Math.PI * 2);
    ctx.fill();
    // Left arm resting.
    ctx.strokeStyle = PALETTE.miloCloak;
    ctx.beginPath();
    ctx.moveTo(504, 366);
    ctx.lineTo(494, 404);
    ctx.stroke();
    // Head and wide-brimmed hat.
    ctx.fillStyle = PALETTE.miloSkin;
    ctx.beginPath();
    ctx.arc(526, 326, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.miloHat;
    ctx.beginPath();
    ctx.ellipse(526, 314, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(506, 314);
    ctx.quadraticCurveTo(526, 282, 546, 314);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(512, 306, 28, 4);
    // Eyes and a small smile.
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(519, 326, 2.4, 0, Math.PI * 2);
    ctx.arc(533, 326, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(526, 332, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawRug() {
    ctx.fillStyle = PALETTE.rug;
    ctx.beginPath();
    ctx.ellipse(640, 522, 190, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 522, 172, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(640, 522, 60, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawDust() {
    for (const m of motes) {
      ctx.fillStyle = `rgba(242,230,207,${m.a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspotHints(state) {
    // A soft glow and a label over the hotspot the pointer rests on; small glints on
    // the things still waiting to be used, so the scene reads as clickable.
    if (state.hovered) {
      const h = HOTSPOTS[state.hovered];
      ctx.fillStyle = 'rgba(255,217,122,0.16)';
      roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,217,122,0.85)';
      ctx.lineWidth = 2;
      roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
      ctx.stroke();
      ctx.font = `600 17px ${UI_FONT}`;
      const label = h.label;
      const w = ctx.measureText(label).width + 20;
      const lx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), FIELD.width - w - 8);
      const ly = Math.max(h.y - 34, 8);
      ctx.fillStyle = 'rgba(24,16,10,0.92)';
      roundRect(ctx, lx, ly, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.highlight;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + w / 2, ly + 14);
    }
    if (!state.hasKey) glint(ctx, 1078, 384, 9, 'rgba(255,240,180,0.9)');
    if (!state.hasOil) glint(ctx, 154, 282, 9, 'rgba(255,240,180,0.9)');
    if (!state.lanternLit) glint(ctx, 644, 92, 8, 'rgba(255,240,180,0.7)');
    if (!state.chestOpen) glint(ctx, 900, 470, 8, 'rgba(255,240,180,0.7)');
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, FIELD.dialogueY, FIELD.width, FIELD.dialogueH);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, FIELD.dialogueY, FIELD.width, 3);
    ctx.fillRect(0, FIELD.dialogueY + FIELD.dialogueH - 2, FIELD.width, 2);
    if (!state.dialogue) return;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `700 17px ${UI_FONT}`;
    ctx.fillText(state.dialogue.who, 28, FIELD.dialogueY + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 20px ${FONT}`;
    wrapText(state.dialogue.text, 28, FIELD.dialogueY + 54, FIELD.width - 56, 24);
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function drawInventory(state) {
    ctx.fillStyle = '#1d150e';
    ctx.fillRect(0, FIELD.inventoryY, FIELD.width, FIELD.height - FIELD.inventoryY);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, FIELD.inventoryY, FIELD.width, 3);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SATCHEL', 28, FIELD.inventoryY + 44);
    drawSlot(state, 'key', 560);
    drawSlot(state, 'oil', 640);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.textAlign = 'right';
    const hint = state.selected
      ? `Holding the ${ITEMS[state.selected].name.toLowerCase()} — click something to use it.`
      : 'Click an object to pick it up, then click a thing in the attic to use it.';
    ctx.fillText(hint, FIELD.width - 28, FIELD.inventoryY + 44);
    ctx.textAlign = 'left';
  }

  function drawSlot(state, id, x) {
    const owned = id === 'key' ? state.hasKey : state.hasOil;
    const selected = state.selected === id;
    ctx.fillStyle = owned ? '#33261a' : '#171008';
    roundRect(ctx, x, 648, 64, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.highlight : 'rgba(138,106,69,0.7)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, 648, 64, 56, 8);
    ctx.stroke();
    if (!owned) return;
    if (id === 'key') {
      ctx.save();
      ctx.translate(x + 8, 668);
      ctx.scale(0.85, 0.85);
      drawKey(0, 0);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x + 32, 676);
      ctx.scale(0.9, 0.9);
      ctx.fillStyle = '#7fae7a';
      ctx.beginPath();
      ctx.moveTo(-12, 12);
      ctx.quadraticCurveTo(-16, -14, -5, -22);
      ctx.lineTo(-5, -30);
      ctx.lineTo(5, -30);
      ctx.lineTo(5, -22);
      ctx.quadraticCurveTo(16, -14, 12, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9973f';
      ctx.fillRect(-7, -34, 14, 7);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = `12px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + 32, 716);
    ctx.textAlign = 'left';
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(16,10,6,0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 64px ${FONT}`;
    ctx.fillText(TITLE, FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `italic 26px ${FONT}`;
    ctx.fillText(SUBTITLE, FIELD.width / 2, 296);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(440, 330);
    ctx.lineTo(840, 330);
    ctx.stroke();
    glint(ctx, 640, 330, 8, PALETTE.highlight);
    ctx.fillStyle = PALETTE.highlight;
    ctx.font = `600 22px ${UI_FONT}`;
    ctx.fillText(TITLE_HINT, FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  function drawEnding(state) {
    ctx.fillStyle = 'rgba(16,10,6,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = `700 58px ${FONT}`;
    ctx.fillText(END_TITLE, FIELD.width / 2, 210);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 24px ${FONT}`;
    ctx.fillText('Milo found the star chart — and the light to read it by.', FIELD.width / 2, 258);
    ctx.fillStyle = PALETTE.highlight;
    ctx.font = `600 22px ${UI_FONT}`;
    ctx.fillText(END_HINT, FIELD.width / 2, 310);
    ctx.textAlign = 'left';
  }

  function drawVignette() {
    const v = ctx.createRadialGradient(640, 300, 260, 640, 300, 780);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, FIELD.width, FIELD.sceneH);
  }

  function draw(state) {
    fit();
    drawWall();
    drawWindow();
    drawBookshelf();
    drawOilFlask(state);
    drawRug();
    drawDesk(state);
    drawChest(state);
    drawMilo();
    drawLantern(state);
    drawLanternLight(state);
    drawDust();
    drawVignette();
    drawHotspotHints(state);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === SCREEN_END) drawEnding(state);
  }

  fit();
  return { draw, fit };
}
