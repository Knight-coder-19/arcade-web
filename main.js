/* ═══════════════════════════════════════════════════════════════
   main.js — Arcade NCurses Guide
   ═══════════════════════════════════════════════════════════════ */

'use strict';

// ── Highlight.js init ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  hljs.highlightAll();
  initHeroTerminal();
  initColorDemo();
  initStepNav();
  initDemoTerminal();
  initCopyButtons();
  initNavHighlight();
  initHamburger();
});

/* ══════════════════════════════════════════════════════════════
   HERO TERMINAL — typewriter animation
   ══════════════════════════════════════════════════════════════ */
function initHeroTerminal() {
  const el = document.getElementById('hero-terminal-text');
  if (!el) return;

  const lines = [
    { text: '$ ./arcade ./lib/arcade_ncurses.so', color: '#58a6ff', delay: 0 },
    { text: '', delay: 400 },
    { text: '┌─────────────────┐  ┌─────────────────┐', color: '#3fb950', delay: 600 },
    { text: '│    JEUX         │  │    GRAPHIQUES   │', color: '#3fb950', delay: 700 },
    { text: '│  > snake        │  │  > ncurses      │', color: '#f0f6fc', delay: 800 },
    { text: '│    pacman       │  │    sdl2         │', color: '#8b949e', delay: 900 },
    { text: '│    minesweeper  │  │    sfml         │', color: '#8b949e', delay: 1000 },
    { text: '└─────────────────┘  └─────────────────┘', color: '#3fb950', delay: 1100 },
    { text: '', delay: 1200 },
    { text: '┌────────────────────────────────────────┐', color: '#d29922', delay: 1300 },
    { text: '│  SCORES                                │', color: '#d29922', delay: 1400 },
    { text: '│  1. joueur1 ............... 4200       │', color: '#f0f6fc', delay: 1500 },
    { text: '│  2. ghost99 ............... 3800       │', color: '#8b949e', delay: 1600 },
    { text: '└────────────────────────────────────────┘', color: '#d29922', delay: 1700 },
    { text: '', delay: 1800 },
    { text: '  Entrez votre nom : joueur1_', color: '#39d0d8', delay: 1900 },
  ];

  let rendered = '';

  lines.forEach(({ text, color, delay }) => {
    setTimeout(() => {
      const span = color
        ? `<span style="color:${color}">${escHtml(text)}</span>`
        : escHtml(text);
      rendered += span + '\n';
      el.innerHTML = rendered + '<span class="cursor-blink" style="color:#58a6ff">▋</span>';
    }, delay);
  });
}

/* ══════════════════════════════════════════════════════════════
   COLOUR DEMO — Step 4
   ══════════════════════════════════════════════════════════════ */
function initColorDemo() {
  const grid = document.getElementById('color-grid');
  if (!grid) return;

  const colors = [
    { name: 'BLACK',   css: '#1c1c1c', text: '#fff' },
    { name: 'RED',     css: '#f85149', text: '#000' },
    { name: 'GREEN',   css: '#3fb950', text: '#000' },
    { name: 'YELLOW',  css: '#d29922', text: '#000' },
    { name: 'BLUE',    css: '#58a6ff', text: '#000' },
    { name: 'MAGENTA', css: '#bc8cff', text: '#000' },
    { name: 'CYAN',    css: '#39d0d8', text: '#000' },
    { name: 'WHITE',   css: '#f0f6fc', text: '#000' },
    { name: 'DEFAULT', css: '#30363d', text: '#fff' },
  ];

  colors.forEach(({ name, css, text }) => {
    const div = document.createElement('div');
    div.className = 'color-swatch';
    div.style.background = css;
    div.style.color = text;
    div.textContent = name;
    grid.appendChild(div);
  });
}

/* ══════════════════════════════════════════════════════════════
   STEP NAVIGATOR
   ══════════════════════════════════════════════════════════════ */
function initStepNav() {
  const buttons = document.querySelectorAll('.step-nav-btn');
  const panels  = document.querySelectorAll('.step-panel');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.step;

      buttons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const panel = document.querySelector(`.step-panel[data-panel="${target}"]`);
      if (panel) {
        panel.classList.add('active');
        // Re-highlight newly visible code blocks
        panel.querySelectorAll('pre code:not(.hljs)').forEach(block => {
          hljs.highlightElement(block);
        });
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   TERMINAL DÉMO NCURSES — simulation en direct de 3 scènes
   ══════════════════════════════════════════════════════════════ */

// ── Définition des scènes ────────────────────────────────────

const SCENES = {

  menu: () => {
    // Simulation du menu Arcade en ncurses
    const W = 56;
    const line = (s, cls = '') =>
      cls ? `<span class="${cls}">${s}</span>` : s;

    const boxTop    = (w, title) =>
      `<span class="nc-green">┌${'─'.repeat(2)} ${title} ${'─'.repeat(w - title.length - 6)}┐</span>`;
    const boxBot    = (w) =>
      `<span class="nc-green">└${'─'.repeat(w - 2)}┘</span>`;
    const boxRow    = (content, w) => {
      const pad = w - 2 - stripAnsi(content).length;
      return `<span class="nc-green">│</span>${content}${' '.repeat(Math.max(0, pad))}<span class="nc-green">│</span>`;
    };

    const gamesTitle = 'JEUX';
    const gfxTitle   = 'GRAPHIQUES';
    const halfW = 26;

    const gamesList = ['snake', 'pacman', 'minesweeper'];
    const gfxList   = ['ncurses', 'sdl2', 'sfml'];

    let rows = [];

    // Header
    rows.push(line('  ARCADE — Select your game and library', 'nc-cyan nc-bold'));
    rows.push('');

    // Top row: games | graphics  (side by side)
    const topH = 5;
    const topLines = [];
    topLines.push(
      `<span class="nc-yellow">┌─ ${gamesTitle} ${'─'.repeat(halfW - gamesTitle.length - 4)}┐</span>` +
      `  ` +
      `<span class="nc-yellow">┌─ ${gfxTitle} ${'─'.repeat(halfW - gfxTitle.length - 4)}┐</span>`
    );
    for (let i = 0; i < 3; i++) {
      const g = gamesList[i] || '';
      const gx = gfxList[i] || '';
      const gStr = i === 0
        ? `<span class="nc-sel"> > ${g.padEnd(halfW - 6)} </span>`
        : `<span class="nc-white">   ${g.padEnd(halfW - 6)} </span>`;
      const gxStr = i === 0
        ? `<span class="nc-sel"> > ${gx.padEnd(halfW - 6)} </span>`
        : `<span class="nc-white">   ${gx.padEnd(halfW - 6)} </span>`;
      topLines.push(
        `<span class="nc-yellow">│</span>${gStr}<span class="nc-yellow">│</span>` +
        `  ` +
        `<span class="nc-yellow">│</span>${gxStr}<span class="nc-yellow">│</span>`
      );
    }
    topLines.push(
      `<span class="nc-yellow">└${'─'.repeat(halfW)}┘</span>` +
      `  ` +
      `<span class="nc-yellow">└${'─'.repeat(halfW)}┘</span>`
    );
    rows.push(...topLines);
    rows.push('');

    // Boîte scores
    const fullW = halfW * 2 + 2;
    rows.push(`<span class="nc-blue">┌─ SCORES ${'─'.repeat(fullW - 10)}┐</span>`);
    const scores = [
      ['1.', 'snake_master', '9420'],
      ['2.', 'ghost99',      '7800'],
      ['3.', 'joueur1',      '4200'],
    ];
    scores.forEach(([n, name, sc]) => {
      const inner = ` ${n} <span class="nc-white">${name.padEnd(18)}</span><span class="nc-yellow">${sc.padStart(8)}</span> `;
      const innerLen = (n + ' ' + name).length + sc.length + 4;
      const pad = fullW - innerLen - 2;
      rows.push(
        `<span class="nc-blue">│</span>${inner}${' '.repeat(Math.max(0, fullW - 34))}<span class="nc-blue">│</span>`
      );
    });
    rows.push(`<span class="nc-blue">└${'─'.repeat(fullW)}┘</span>`);
    rows.push('');

    // Saisie du nom
    rows.push(`<span class="nc-magenta">┌─ ENTREZ VOTRE NOM ${'─'.repeat(fullW - 21)}┐</span>`);
    rows.push(`<span class="nc-magenta">│</span> <span class="nc-white">&gt; joueur1</span><span class="cursor-blink nc-cyan">█</span>${' '.repeat(fullW - 12)}<span class="nc-magenta">│</span>`);
    rows.push(`<span class="nc-magenta">└${'─'.repeat(fullW)}┘</span>`);
    rows.push('');

    // Raccourcis clavier
    rows.push(`<span class="nc-black"> [F1] lib suiv.  [F2] jeu suiv.  [F3] restart  [F4] menu  [F5] quitter </span>`);

    return rows.join('\n');
  },

  snake: () => {
    // 38×18 snake game grid
    const W = 38, H = 16;
    const grid = Array.from({ length: H }, () => Array(W).fill({ c: ' ', cls: '' }));

    // Walls
    for (let x = 0; x < W; x++) {
      grid[0][x]     = { c: '─', cls: 'nc-white' };
      grid[H-1][x]   = { c: '─', cls: 'nc-white' };
    }
    for (let y = 0; y < H; y++) {
      grid[y][0]     = { c: '│', cls: 'nc-white' };
      grid[y][W-1]   = { c: '│', cls: 'nc-white' };
    }
    grid[0][0]       = { c: '┌', cls: 'nc-white' };
    grid[0][W-1]     = { c: '┐', cls: 'nc-white' };
    grid[H-1][0]     = { c: '└', cls: 'nc-white' };
    grid[H-1][W-1]   = { c: '┘', cls: 'nc-white' };

    // Snake body
    const snake = [
      [19, 8], [18, 8], [17, 8], [16, 8], [15, 8],
      [15, 9], [15, 10], [16, 10], [17, 10],
    ];
    snake.forEach(([x, y], i) => {
      grid[y][x] = i === 0
        ? { c: '@', cls: 'nc-green nc-bold' }
        : { c: 'o', cls: 'nc-green' };
    });

    // Food
    grid[5][28] = { c: '*', cls: 'nc-red nc-bold' };
    grid[12][8] = { c: '*', cls: 'nc-red nc-bold' };

    // Render grid
    const rows = [];

    // Barre de score au-dessus
    rows.push(`<span class="nc-cyan nc-bold"> SNAKE  </span><span class="nc-white">Score : </span><span class="nc-yellow nc-bold">1240</span>   <span class="nc-white">Longueur : </span><span class="nc-yellow">9</span>`);
    rows.push('');

    for (let y = 0; y < H; y++) {
      let row = '';
      for (let x = 0; x < W; x++) {
        const cell = grid[y][x];
        if (cell.cls) {
          row += `<span class="${cell.cls}">${cell.c}</span>`;
        } else {
          row += cell.c;
        }
      }
      rows.push(row);
    }

    rows.push('');
    rows.push(`<span class="nc-black"> [↑↓←→] déplacer   [F3] restart   [F4] menu   [F5] quitter </span>`);

    return rows.join('\n');
  },

  pacman: () => {
    // Labyrinthe Pacman
    const maze = [
      '┌──────────────────────────────────┐',
      '│····························· ····│',
      '│·┌──┐·┌─────┐·┌─────┐·┌──┐·│···│',
      '│O│  │·│     │·│     │·│  │·│···│',
      '│·└──┘·└─────┘·└─────┘·└──┘·│···│',
      '│·······················  ···│···│',
      '│·┌──┐·┌─┐·┌───────┐·┌─┐·┌──┘···│',
      '│·└──┘·│ │·└──┐ ┌──┘·│ │·└─────·│',
      '│······│ │    │ │    │ │········│',
      '│·┌────┘ └─┐·┌┘ └┐·┌─┘ └────┐·│',
      '│·│   GHOSTS  │·│     │·│        │·│',
      '│·└──┐·┌────┘·└─────┘·└────·┌──┘·│',
      '│····│·│···················│·│····│',
      '│O···└─┘·┌─────┐·┌─────┐·└─┘···O│',
      '│·········│     │·│     │·········│',
      '└──────────────────────────────────┘',
    ];

    // Positions
    const pacPos   = { x: 18, y: 9 };
    const ghosts   = [
      { x: 16, y: 10, color: 'nc-red',     c: 'M' },
      { x: 18, y: 10, color: 'nc-magenta', c: 'M' },
      { x: 20, y: 10, color: 'nc-cyan',    c: 'M' },
    ];

    const rows = [];
    rows.push(`<span class="nc-yellow nc-bold"> PACMAN </span><span class="nc-white">Score : </span><span class="nc-yellow nc-bold">3200</span>   <span class="nc-white">Vies : </span><span class="nc-yellow">◉◉◉</span>`);
    rows.push('');

    maze.forEach((line, y) => {
      let row = '';
      for (let x = 0; x < line.length; x++) {
        const ch = line[x];

        // Pacman
        if (x === pacPos.x && y === pacPos.y) {
          row += `<span class="nc-yellow nc-bold">C</span>`;
          continue;
        }

        // Ghosts
        const ghost = ghosts.find(g => g.x === x && g.y === y);
        if (ghost) {
          row += `<span class="${ghost.color} nc-bold">${ghost.c}</span>`;
          continue;
        }

        // Map characters
        if ('│─┌┐└┘┤├┬┴┼'.includes(ch)) {
          row += `<span class="nc-blue">${ch}</span>`;
        } else if (ch === '·') {
          row += `<span class="nc-white">·</span>`;
        } else if (ch === 'O') {
          row += `<span class="nc-yellow nc-bold">O</span>`;
        } else {
          row += ch;
        }
      }
      rows.push(row);
    });

    rows.push('');
    rows.push(`<span class="nc-black"> [↑↓←→] déplacer   [F3] restart   [F4] menu   [F5] quitter </span>`);

    return rows.join('\n');
  },
};

// ── Contrôleur du terminal démo ──────────────────────────────
function initDemoTerminal() {
  const body = document.getElementById('ncurses-demo');
  const btns = document.querySelectorAll('.demo-btn');
  if (!body) return;

  let currentScene = 'menu';

  function renderScene(name) {
    currentScene = name;
    const fn = SCENES[name];
    if (fn) body.innerHTML = fn();
  }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderScene(btn.dataset.scene);
    });
  });

  // Initial render
  renderScene('menu');

  // Animate pacman/snake cursor blink effect
  setInterval(() => {
    if (currentScene === 'snake' || currentScene === 'menu') {
      renderScene(currentScene);
    }
  }, 600);
}

/* ══════════════════════════════════════════════════════════════
   COPY BUTTONS
   ══════════════════════════════════════════════════════════════ */
function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const el = document.getElementById(targetId);
      if (!el) return;

      const text = el.textContent;
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = 'Copié !';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copier';
          btn.classList.remove('copied');
        }, 2000);
      }).catch(() => {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        btn.textContent = 'Copié !';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copier';
          btn.classList.remove('copied');
        }, 2000);
      });
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   NAVBAR — active section highlight on scroll
   ══════════════════════════════════════════════════════════════ */
function initNavHighlight() {
  const sections = document.querySelectorAll('section[id], header[id]');
  const links    = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ══════════════════════════════════════════════════════════════
   HAMBURGER menu (mobile)
   ══════════════════════════════════════════════════════════════ */
function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const open = links.style.display === 'flex';
    links.style.display = open ? 'none' : 'flex';
    links.style.flexDirection = 'column';
    links.style.position = 'absolute';
    links.style.top = '56px';
    links.style.left = '0';
    links.style.right = '0';
    links.style.background = '#0d1117';
    links.style.padding = '1rem 2rem';
    links.style.borderBottom = '1px solid #30363d';
    links.style.zIndex = '200';
  });
}

/* ══════════════════════════════════════════════════════════════
   UTILITIES
   ══════════════════════════════════════════════════════════════ */
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripAnsi(str) {
  // rough strip of HTML tags for length calculation
  return str.replace(/<[^>]*>/g, '');
}
