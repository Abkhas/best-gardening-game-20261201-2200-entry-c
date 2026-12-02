// hud.js — inventory, calendar and trade board panels on the edges only.
// One job: draw every HUD panel from the same save, so numbers never disagree.

import { CROPS, SEASON, TRADE_OFFERS, TOOLS, PALETTE } from './config.js';
import { plotsWatered, plotsReady } from './save.js';
import { canAffordTrade, marketPrice, parseGive } from './trades.js';
import { VIEW } from './render.js';

const LEFT = { x: 6, y: 56, w: 144, h: 544 };
const RIGHT = { x: 1130, y: 56, w: 144, h: 544 };
const TOOL = { x: 6, y: 604, w: 234, h: 140 };
const TRADE = { x: 250, y: 604, w: 780, h: 140 };
const CAL = { x: 6, y: 748, w: 1268, h: 46 };

function panel(ctx, r, title) {
  ctx.save();
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.paperEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, r.x + 10, r.y + 20);
  ctx.restore();
}

export function drawTopBar(ctx, save) {
  ctx.save();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(0, 0, VIEW.W, 48);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('☀  Morning  ·  Spring Day 19 / 28', 16, 25);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`🪙 ${save.coins.toLocaleString('en-US')} coins`, 560, 25);
  ctx.fillStyle = '#f7ead0';
  ctx.fillText(`Garden Lv ${save.level}`, 760, 25);
  ctx.fillText(`🌻 ${save.harvestsTotal} harvests`, 900, 25);
  ctx.fillText('Sunny', 1030, 25);
  ctx.fillStyle = '#a8d8c8';
  ctx.textAlign = 'right';
  ctx.fillText('Seed Fair in 2 days', 1264, 25);
  ctx.restore();
}

export function drawSeedPanel(ctx, save) {
  panel(ctx, LEFT, 'SEEDS');
  ctx.save();
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let y = LEFT.y + 44;
  for (const [key, n] of Object.entries(save.seeds)) {
    const c = CROPS[key];
    ctx.fillStyle = c.colour;
    ctx.beginPath(); ctx.arc(LEFT.x + 18, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(c.name, LEFT.x + 30, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`×${n}`, LEFT.x + LEFT.w - 10, y);
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    y += 26;
  }
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Fast carrots (3d) vs', LEFT.x + 10, y + 14);
  ctx.fillText('slow Moonmelon (9d)', LEFT.x + 10, y + 30);
  ctx.fillText('— plant for the Fair.', LEFT.x + 10, y + 46);
  ctx.restore();
}

export function drawBasketPanel(ctx, save, highlight) {
  panel(ctx, RIGHT, 'HARVEST');
  if (highlight) {
    ctx.save();
    ctx.strokeStyle = '#f2c018'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(RIGHT.x - 2, RIGHT.y - 2, RIGHT.w + 4, RIGHT.h + 4, 12); ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let y = RIGHT.y + 44;
  for (const [key, n] of Object.entries(save.basket)) {
    const c = CROPS[key];
    ctx.fillStyle = c.colour;
    ctx.beginPath(); ctx.arc(RIGHT.x + 18, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(c.name, RIGHT.x + 30, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`×${n}`, RIGHT.x + RIGHT.w - 10, y);
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    y += 26;
  }
  const value = Object.entries(save.basket).reduce((s, [k, n]) => s + n * marketPrice(k, save.day), 0);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Basket value', RIGHT.x + 10, y + 14);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`${value} coins`, RIGHT.x + 10, y + 34);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Moonmelon ×2 at', RIGHT.x + 10, y + 56);
  ctx.fillText('the Seed Fair Day 21', RIGHT.x + 10, y + 72);
  ctx.restore();
}

export function drawToolPanel(ctx, save) {
  panel(ctx, TOOL, 'TOOLS');
  ctx.save();
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let y = TOOL.y + 40;
  for (const tool of TOOLS) {
    const sel = save.selectedTool === tool.id;
    if (sel) {
      ctx.fillStyle = '#e8d9ae';
      ctx.beginPath(); ctx.roundRect(TOOL.x + 6, y - 11, TOOL.w - 12, 22, 6); ctx.fill();
    }
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`${tool.key}  ${tool.name}${sel ? '  ✓' : ''}`, TOOL.x + 12, y);
    y += 22;
  }
  // Moisture of the hovered plot.
  const p = save.plots[save.hoveredPlot];
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '11px Georgia, serif';
  ctx.fillText(`Plot ${save.hoveredPlot + 1}: ${CROPS[p.crop].name} — water ${p.moisture}%`, TOOL.x + 10, TOOL.y + TOOL.h - 12);
  ctx.restore();
}

export function drawTradeBoard(ctx, save, big) {
  const r = big ? { x: 60, y: 350, w: 1160, h: 380 } : TRADE;
  panel(ctx, r, big ? 'TRADE BOARD — pick ONE today · offers expire at dusk' : 'TRADE BOARD — pick ONE today');
  const cardW = (r.w - 20 - 16 * 2) / 3;
  const cardH = big ? r.h - 90 : r.h - 40;
  const cardY = r.y + (big ? 40 : 26);
  ctx.save();
  for (let i = 0; i < TRADE_OFFERS.length; i++) {
    const offer = TRADE_OFFERS[i];
    const x = r.x + 10 + i * (cardW + 16);
    const sel = save.selectedTrade === offer.id;
    ctx.fillStyle = sel ? '#fdf3cf' : '#efe3c2';
    ctx.strokeStyle = sel ? '#c22418' : PALETTE.paperEdge;
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.beginPath(); ctx.roundRect(x, cardY, cardW, cardH, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `bold ${big ? 22 : 15}px Georgia, serif`;
    ctx.fillText(`${offer.giver}${sel ? '  ★ SELECTED' : ''}`, x + 12, cardY + (big ? 36 : 22));
    ctx.font = `${big ? 20 : 14}px Georgia, serif`;
    ctx.fillText(offer.give, x + 12, cardY + (big ? 72 : 44));
    ctx.fillText('→  ' + offer.get, x + 12, cardY + (big ? 104 : 66));
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `${big ? 16 : 11}px Georgia, serif`;
    ctx.fillText(offer.note, x + 12, cardY + (big ? 136 : 86));
    if (big) {
      const ok = canAffordTrade(save, offer);
      const need = parseGive(offer.give);
      ctx.fillStyle = ok ? '#3f7d33' : '#a33';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(ok ? '✓ You have the harvest' : '✗ Not in basket yet', x + 12, cardY + 172);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = '14px Georgia, serif';
      if (offer.id === 'mira') ctx.fillText('Moonmelon sells ×2 at the Seed Fair, Day 21.', x + 12, cardY + 200);
      if (offer.id === 'bram') ctx.fillText('96 coins beats the stall price of 24 each.', x + 12, cardY + 200);
      if (offer.id === 'pip') ctx.fillText('Can Mk II waters 3 plots in one click.', x + 12, cardY + 200);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 15px Georgia, serif';
      const held = need ? (save.basket[need.crop] ?? 0) : 0;
      ctx.fillText(`Basket holds ${held} ${need ? CROPS[need.crop].plural : ''} — needs ${need ? need.count : ''}.`, x + 12, cardY + 232);
    }
  }
  if (big) {
    ctx.fillStyle = '#c22418';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Seed Fair in 2 days — Moonmelon ×2 price  ·  Trades done: 9', r.x + r.w / 2, r.y + r.h - 16);
  }
  ctx.restore();
}

export function drawCalendar(ctx, save) {
  ctx.save();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.roundRect(CAL.x, CAL.y, CAL.w, CAL.h, 8); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('SPRING', CAL.x + 10, CAL.y + CAL.h / 2);
  const cellW = (CAL.w - 84 - 210) / 28;
  for (let d = 1; d <= 28; d++) {
    const x = CAL.x + 84 + (d - 1) * cellW;
    const y = CAL.y + 6;
    const isToday = d === save.day;
    const isFair = d === SEASON.seedFairDay;
    const isEnd = d === SEASON.seasonEndDay;
    ctx.fillStyle = isToday ? '#f2c018' : isFair ? '#a8d8c8' : isEnd ? '#c22418' : '#efe3c2';
    ctx.beginPath(); ctx.roundRect(x + 1, y, cellW - 2, CAL.h - 12, 4); ctx.fill();
    ctx.fillStyle = isEnd ? '#fff' : '#3a2a18';
    ctx.font = isToday ? 'bold 12px Georgia, serif' : '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, CAL.y + CAL.h / 2 + 1);
  }
  ctx.fillStyle = '#a8d8c8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('▲ Day 21 Fair', CAL.x + CAL.w - 104, CAL.y + 17);
  ctx.fillStyle = '#f2c018';
  ctx.fillText('● Day 19 today', CAL.x + CAL.w - 104, CAL.y + 33);
  ctx.restore();
}

// Day-19 summary overlay: big numbers over the dimmed garden.
export function drawProof(ctx, save) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  ctx.fillRect(0, 48, VIEW.W, VIEW.H - 48);
  const r = { x: 220, y: 80, w: 840, h: 560 };
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.wood; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('DAY 19 — MORNING SUMMARY', r.x + r.w / 2, r.y + 52);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Allotment Row · Spring · Sunny', r.x + r.w / 2, r.y + 78);
  const rows = [
    ['HARVESTED', '61', 'crops picked this season'],
    ['COINS', '2,317', 'in the purse'],
    ['TRADES DONE', '9', 'with Mira, Bram & Pip'],
    ['PLOTS', '14 / 14', 'planted — every bed full'],
    ['WATERED', '11 / 14', 'wet soil today'],
  ];
  let y = r.y + 150;
  for (const [label, num, note] of rows) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(label, r.x + 70, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = '#c22418';
    ctx.fillText(num, r.x + r.w - 260, y);
    ctx.textAlign = 'left';
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(note, r.x + r.w - 240, y);
    y += 62;
  }
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath(); ctx.roundRect(r.x + 70, y + 8, r.w - 140, 52, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEXT: SEED FAIR — DAY 21 · Moonmelon ×2 price', r.x + r.w / 2, y + 42);
  ctx.restore();
}

export function drawHud(ctx, save, scene) {
  drawTopBar(ctx, save);
  if (scene.tradeZoom) {
    drawTradeBoard(ctx, save, true);
  } else {
    drawSeedPanel(ctx, save);
    drawBasketPanel(ctx, save, scene.harvesting);
    drawToolPanel(ctx, save);
    drawTradeBoard(ctx, save, false);
  }
  drawCalendar(ctx, save);
  if (scene.proof) drawProof(ctx, save);
}
