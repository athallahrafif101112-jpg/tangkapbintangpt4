const W = 360, H = 560, MAX_LIVES = 5;
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
cv.width = W; cv.height = H;
const overlay = document.getElementById('overlay'), titleEl = document.getElementById('title'),
      msgEl = document.getElementById('msg'), btn = document.getElementById('startBtn');
const bg = Array.from({length: 45}, () => [Math.random() * W, Math.random() * H, Math.random() < .2 ? 2 : 1]);
const keys = {};
let player, items, score, lives, best = 0, running = false, paused = false, last = 0, spawnT = 0;
try { best = +localStorage.getItem('tb-best') || 0; } catch (e) {}

function reset() {
  player = {x: W / 2, w: 64, h: 18};
  items = []; score = 0; lives = MAX_LIVES; spawnT = 0.5;
}
const speed = () => Math.min(320, 120 + score * 4);

function spawn() {
  const bomb = Math.random() < 0.28;
  items.push({x: 20 + Math.random() * (W - 40), y: -20, r: bomb ? 14 : 12, bomb,
              v: speed() * (0.8 + Math.random() * 0.6), rot: Math.random() * 6});
}

function update(dt) {
  const dir = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
  player.x += dir * 340 * dt;
  player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, player.x));
  spawnT -= dt;
  if (spawnT <= 0) { spawn(); spawnT = Math.max(0.35, 0.95 - score * 0.012); }
  const py = H - 48;
  for (const it of items) {
    it.y += it.v * dt; it.rot += dt * 2;
    if (it.y + it.r >= py && it.y - it.r <= py + player.h && Math.abs(it.x - player.x) <= player.w / 2 + it.r * .5) {
      it.done = true;
      if (it.bomb) lives--; else score++;
    } else if (it.y - it.r > H) {
      it.done = true;
      if (!it.bomb) lives--;
    }
  }
  items = items.filter(i => !i.done);
  if (lives <= 0) end();
}

function star(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}

function draw() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1a52'); g.addColorStop(1, '#0f0d2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(232,230,255,.5)';
  for (const s of bg) ctx.fillRect(s[0], s[1], s[2], s[2]);

  for (const it of items) {
    if (it.bomb) {
      ctx.strokeStyle = 'rgba(255,90,78,.35)'; ctx.lineWidth = it.r;
      ctx.beginPath(); ctx.moveTo(it.x, it.y - it.r * 3); ctx.lineTo(it.x, it.y); ctx.stroke();
      ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(it.x, it.y, it.r, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#ffcf5c'; ctx.shadowColor = '#ffcf5c'; ctx.shadowBlur = 12;
      star(it.x, it.y, it.r, it.rot); ctx.shadowBlur = 0;
    }
  }

  const px = player.x, py = H - 48, w = player.w;
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.moveTo(px - w / 2, py); ctx.lineTo(px + w / 2, py);
  ctx.lineTo(px + w / 2 - 8, py + player.h + 6); ctx.lineTo(px - w / 2 + 8, py + player.h + 6);
  ctx.closePath(); ctx.fill();

  ctx.font = '700 22px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8e6ff';
  ctx.fillText('Skor ' + score, 16, 28);
  for (let i = 0; i < MAX_LIVES; i++) {
    ctx.fillStyle = i < lives ? '#ffcf5c' : 'rgba(232,230,255,.2)';
    ctx.beginPath(); ctx.arc(W - 20 - i * 20, 28, 6, 0, 7); ctx.fill();
  }
}

function loop(t) {
  if (!running || paused) return;
  const dt = Math.min((t - last) / 1000, 0.05); last = t;
  update(dt);
  if (running) draw();
  requestAnimationFrame(loop);
}

function start() {
  reset(); paused = false; overlay.hidden = true; running = true;
  last = performance.now(); requestAnimationFrame(loop);
}

function end() {
  running = false;
  if (score > best) {
    best = score;
    try { localStorage.setItem('tb-best', best); } catch (e) {}
  }
  titleEl.textContent = 'Game selesai';
  msgEl.textContent = 'Skor kamu ' + score + '. Rekor ' + best + '.';
  btn.textContent = 'Main lagi';
  overlay.hidden = false; btn.focus();
}

function pause() {
  if (!running || paused) return;
  paused = true;
  titleEl.textContent = 'Dijeda';
  msgEl.textContent = 'Tekan Esc atau tombol di bawah untuk lanjut.';
  btn.textContent = 'Lanjut';
  overlay.hidden = false; btn.focus();
}

function resume() {
  paused = false; overlay.hidden = true;
  last = performance.now(); requestAnimationFrame(loop);
}

function move(e) {
  if (!running || paused) return;
  const r = cv.getBoundingClientRect();
  player.x = (e.clientX - r.left) / r.width * W;
}

reset(); draw();
const wrap = document.getElementById('wrap');
wrap.addEventListener('pointermove', move);
wrap.addEventListener('pointerdown', move);
btn.addEventListener('click', () => paused ? resume() : start());
addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'Escape') paused ? resume() : pause();
});
addEventListener('keyup', e => { keys[e.key] = false; });
