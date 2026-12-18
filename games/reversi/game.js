(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const youEl = document.getElementById('you');
  const aiEl = document.getElementById('ai');
  const turnEl = document.getElementById('turn');
  const messageEl = document.getElementById('message');
  const restartEl = document.getElementById('restart');

  const W = canvas.width, H = canvas.height, N = 8, T = W / N;
  // 0 empty, 1 you (black ●), 2 ai (white ○)
  let board, turn, over;

  const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];

  function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }

  function newGame() {
    board = Array.from({ length: N }, () => new Array(N).fill(0));
    board[3][3] = 2; board[4][4] = 2; board[3][4] = 1; board[4][3] = 1;
    turn = 1; over = false; messageEl.textContent = 'Your move (●).';
    update(); draw();
  }

  function flips(r, c, p) {
    if (board[r][c]) return [];
    const opp = p === 1 ? 2 : 1; const out = [];
    for (const [dr, dc] of DIRS) {
      const line = []; let nr = r + dr, nc = c + dc;
      while (inB(nr, nc) && board[nr][nc] === opp) { line.push([nr, nc]); nr += dr; nc += dc; }
      if (line.length && inB(nr, nc) && board[nr][nc] === p) out.push(...line);
    }
    return out;
  }

  function legalFor(p) {
    const out = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const f = flips(r, c, p); if (f.length) out.push({ r, c, flips: f }); }
    return out;
  }

  function place(r, c, p) {
    const f = flips(r, c, p);
    board[r][c] = p;
    for (const [fr, fc] of f) board[fr][fc] = p;
  }

  function count(p) { let n = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (board[r][c] === p) n++; return n; }

  function update() {
    youEl.textContent = String(count(1)); aiEl.textContent = String(count(2));
    turnEl.textContent = turn === 1 ? 'You' : 'AI';
  }

  function nextTurn() {
    update();
    const mine = legalFor(turn);
    const other = legalFor(turn === 1 ? 2 : 1);
    if (!mine.length && !other.length) { over = true; const y = count(1), a = count(2); messageEl.textContent = y > a ? 'You win! 🎉' : a > y ? 'AI wins!' : 'Draw!'; return; }
    if (!mine.length) { messageEl.textContent = 'No moves — passing.'; turn = turn === 1 ? 2 : 1; setTimeout(nextTurn, 600); return; }
    if (turn === 2) setTimeout(aiMove, 450);
    else messageEl.textContent = 'Your move (●).';
  }

  function onClick(e) {
    if (over || turn !== 1) return;
    const rect = canvas.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left) * (W / rect.width) / T);
    const r = Math.floor((e.clientY - rect.top) * (H / rect.height) / T);
    if (!inB(r, c)) return;
    const moves = legalFor(1);
    const mv = moves.find(m => m.r === r && m.c === c);
    if (!mv) return;
    place(r, c, 1); turn = 2; nextTurn(); draw();
  }

  function aiMove() {
    const moves = legalFor(2);
    if (!moves.length) { turn = 1; nextTurn(); return; }
    // greedy: maximize flips, prefer corners
    let best = moves[0];
    for (const m of moves) {
      const corner = (m.r === 0 || m.r === 7) && (m.c === 0 || m.c === 7);
      const score = m.flips.length + (corner ? 20 : 0);
      const bscore = best.flips.length + (((best.r === 0 || best.r === 7) && (best.c === 0 || best.c === 7)) ? 20 : 0);
      if (score > bscore) best = m;
    }
    place(best.r, best.c, 2); turn = 1; nextTurn(); draw();
  }

  function draw() {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1b6b3a'); g.addColorStop(1, '#0f3a22');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath(); ctx.moveTo(i * T, 0); ctx.lineTo(i * T, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * T); ctx.lineTo(W, i * T); ctx.stroke();
    }
    const moves = turn === 1 && !over ? legalFor(1) : [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = c * T, y = r * T, cx = x + T / 2, cy = y + T / 2;
      if (board[r][c]) {
        const col = board[r][c] === 1 ? '#1a1a2e' : '#f5f5ff';
        ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, T * 0.38, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (moves.some(m => m.r === r && m.c === c)) {
        ctx.fillStyle = 'rgba(128,237,153,0.4)'; ctx.beginPath(); ctx.arc(cx, cy, T * 0.12, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  canvas.addEventListener('click', onClick);
  restartEl.addEventListener('click', newGame);
  newGame();
})();
