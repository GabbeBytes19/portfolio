// Browser side of the SFML layer: pictures, canvas, keyboard. Called from sfml_web.cc.
const KEYS = { Escape: 36, Space: 57, Enter: 58, Backspace: 59, Left: 71, Right: 72, Up: 73, Down: 74 };
for (let i = 0; i < 26; i++) KEYS[String.fromCharCode(65 + i)] = i;
const css = (c) => `rgba(${c >>> 24},${(c >>> 16) & 255},${(c >>> 8) & 255},${(c & 255) / 255})`;
const LINE = 1.172; // line height of Roboto

const Corson = {
  textures: {}, byId: [], events: [], down: new Set(), frameSeconds: 1 / 60, screen: '', seen: '',
  open(w, h) {
    const canvas = document.getElementById('screen');
    canvas.width = w; canvas.height = h;
    this.ctx = canvas.getContext('2d');
  },
  fontId: (path) => (path.includes('titlefont') ? 2 : 1),
  clear(c) {
    const g = this.ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = css(c);
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    this.seen = 'play';
  },
  image(id, a, b, c, d, e, f) {
    const t = this.byId[id], g = this.ctx;
    g.setTransform(a, b, c, d, e, f);
    g.imageSmoothingEnabled = Math.hypot(a, b) * t.w < t.img.width; // pixel art stays sharp when enlarged
    g.drawImage(t.img, 0, 0, t.w, t.h);
  },
  shape(round, m, w, h, fill, line, thick) {
    const g = this.ctx;
    g.setTransform(...m);
    g.beginPath();
    if (round) g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); else g.rect(0, 0, w, h);
    g.fillStyle = css(fill); g.fill();
    if (thick > 0) {
      g.beginPath();
      if (round) g.arc(w / 2, h / 2, w / 2 + thick / 2, 0, Math.PI * 2); else g.rect(-thick / 2, -thick / 2, w + thick, h + thick);
      g.lineWidth = thick; g.strokeStyle = css(line); g.stroke();
    }
  },
  text(s, font, size, m, fill, line, thick) {
    if (s === 'New game') { this.seen = 'menu'; this.row = 0; this.chosen = 0; }
    if (this.seen === 'menu') { if (fill === 0xff0000ff) this.chosen = this.row; this.row++; }
    if (s === 'INSTRUCTIONS') this.seen = 'help';
    if (s.includes(' wins!')) this.seen = 'over';
    const g = this.ctx;
    g.setTransform(...m);
    g.font = `${size}px corson${font}`;
    g.lineJoin = 'round';
    s.split('\n').forEach((row, i) => {
      const y = size + i * size * LINE;
      if (thick > 0) { g.lineWidth = 2 * thick; g.strokeStyle = css(line); g.strokeText(row, 0, y); }
      g.fillStyle = css(fill); g.fillText(row, 0, y);
    });
  },
  measure(s, font, size, thick) {
    if (!s) return [0, 0, 0, 0];
    const g = this.ctx;
    g.font = `${size}px corson${font}`;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    s.split('\n').forEach((row, i) => {
      const b = g.measureText(row), y = size + i * size * LINE;
      x0 = Math.min(x0, -b.actualBoundingBoxLeft); x1 = Math.max(x1, b.actualBoundingBoxRight);
      y0 = Math.min(y0, y - b.actualBoundingBoxAscent); y1 = Math.max(y1, y + b.actualBoundingBoxDescent);
    });
    return [x0 - thick, y0 - thick, x1 - x0 + 2 * thick, y1 - y0 + 2 * thick];
  },
  nextFrame() {
    if (this.seen !== this.screen) { this.screen = this.seen; showScreen(this.screen); }
    return new Promise((done) => requestAnimationFrame((t) => {
      this.frameSeconds = Math.min(1 / 20, Math.max(1 / 240, (t - (this.last ?? t - 16)) / 1000));
      this.last = t;
      done();
    }));
  },
  press(name) { this.down.add(KEYS[name]); this.events.push([1, KEYS[name]]); },
  release(name) { this.down.delete(KEYS[name]); },
  type(text) { for (const c of text) this.events.push([2, c.charCodeAt(0)]); },
};

const start = document.getElementById('start');
function showScreen(name) {
  start.hidden = name !== 'menu' && name !== 'over';
  start.textContent = name === 'over' ? 'Menu' : 'Play';
  start.style.top = name === 'over' ? '68%' : '';
}
start.addEventListener('click', () => {
  // Same keys as on the desktop: choose New game and type two names.
  const enter = () => { Corson.press('Enter'); Corson.release('Enter'); };
  if (Corson.screen === 'menu') for (let i = 0; i < Corson.chosen; i++) { Corson.press('Up'); Corson.release('Up'); }
  enter();
  if (Corson.screen === 'menu') {
    for (const name of ['Student', 'Builder']) { Corson.type(name); enter(); }
  }
  start.blur();
});

const named = (e) => e.code === 'Space' ? 'Space' : e.code.startsWith('Arrow') ? e.code.slice(5)
  : ['Enter', 'Escape', 'Backspace'].includes(e.key) ? e.key : /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : null;
addEventListener('keydown', (e) => {
  const key = named(e);
  if (e.ctrlKey || e.metaKey || e.altKey || !key) return;
  if (e.target.tagName === 'BUTTON' && (key === 'Enter' || key === 'Space')) return; // let the button work
  e.preventDefault();
  if (!e.repeat || key === 'Left' || key === 'Right') Corson.press(key);
  if (e.key.length === 1) Corson.type(e.key);
});
addEventListener('keyup', (e) => { const key = named(e); if (key) Corson.release(key); });
addEventListener('blur', () => Corson.down.clear());

for (const button of document.querySelectorAll('.keys button')) {
  const hold = button.dataset.hold?.split(' ');
  const press = () => { button.classList.add('on'); hold ? hold.forEach((k) => Corson.press(k)) : (Corson.press(button.dataset.tap), Corson.release(button.dataset.tap)); };
  const release = () => { button.classList.remove('on'); hold?.forEach((k) => Corson.release(k)); };
  button.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); button.setPointerCapture(e.pointerId); press(); });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(end, release);
  button.addEventListener('click', (e) => { if (e.detail === 0) { press(); setTimeout(release, 120); } }); // keyboard users
  button.addEventListener('contextmenu', (e) => e.preventDefault());
}

// Everything is loaded before main() starts, because the game reads its files at once.
var Module = {
  preRun: [() => {
    addRunDependency('pictures');
    const fonts = [document.fonts.load('32px corson1'), document.fonts.load('32px corson2')];
    fetch('textures.json').then((r) => r.json()).then(async (list) => {
      await Promise.all(Object.entries(list).map(async ([path, t], id) => {
        t.img = new Image(); t.img.src = t.src; t.id = id;
        await t.img.decode();
        Corson.textures[path] = t; Corson.byId[id] = t;
      }).concat(fonts));
      start.disabled = false;
      removeRunDependency('pictures');
    }).catch(() => { start.textContent = 'The game could not load'; });
  }],
  print: () => {}, printErr: () => {},
};
