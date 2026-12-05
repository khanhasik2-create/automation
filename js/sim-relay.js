// ============================================================================
// MODULE 3: RELAY LOGIC
// Slide 1: Relay Locking / Holding (Latching) Circuit
// Slide 2: 3-Relay Priority Self-Interlocking (PB1 -> R1+R2 ON | PB3 -> R3 cuts R1+R2)
// ============================================================================
(function () {
  function wire(d, mode) {
    if (mode === 'live') return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow"/>`;
    if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
    if (mode === 'fault') return `<path d="${d}" class="wire-fault"/>`;
    return `<path d="${d}" class="wire-off"/>`;
  }

  function drawPB(x, y, label, sub, type, pressed, energized) {
    const isClosed = type === 'NO' ? pressed : !pressed;
    const capColor = type === 'NO' ? '#10b981' : '#ef4444';
    const barY = type === 'NO' ? (pressed ? y : y - 9) : (pressed ? y + 10 : y + 2);
    const plungerY = pressed ? y - 20 : y - 28;
    const cColor = pressed ? '#ffffff' : (isClosed ? (energized ? '#34d399' : '#f59e0b') : '#64748b');
    return `
      <g>
        <circle cx="${x}" cy="${y}" r="3.2" fill="${energized || pressed ? '#34d399' : '#94a3b8'}"/>
        <circle cx="${x + 26}" cy="${y}" r="3.2" fill="${isClosed && (energized || pressed) ? '#34d399' : '#64748b'}"/>
        <rect x="${x + 4}" y="${plungerY}" width="18" height="5.5" rx="2.5" fill="${capColor}"/>
        <line x1="${x + 13}" y1="${plungerY + 5.5}" x2="${x + 13}" y2="${barY}" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="2 2"/>
        <line x1="${x - 1}" y1="${barY}" x2="${x + 27}" y2="${barY}" stroke="${cColor}" stroke-width="3.2" stroke-linecap="round"/>
        ${pressed ? `<circle cx="${x + 13}" cy="${y}" r="16" fill="${capColor}" opacity="0.26"/>` : ''}
        <text x="${x + 13}" y="${y - 33}" class="svg-label-bold">${label}</text>
        <text x="${x + 13}" y="${y + 20}" class="svg-label" fill="${pressed ? capColor : '#94a3b8'}">${pressed ? 'PRESSED' : sub}</text>
      </g>
    `;
  }

  // ==========================================================================
  // SLIDE 1: RELAY LOCKING / HOLDING (LATCHING)
  // ==========================================================================
  const lk = { latched: false, startPr: false, stopPr: false };
  const lEls = {
    svg: document.getElementById('rlLockSvg'),
    banner: document.getElementById('rlLockBanner'),
    text: document.getElementById('rlLockText'),
    right: document.getElementById('rlLockRight'),
    state: document.getElementById('rlLockCanvasState'),
    flow: document.getElementById('rlLockFlow'),
    btnStart: document.getElementById('btnRlLockStart'),
    btnStop: document.getElementById('btnRlLockStop'),
    btnReset: document.getElementById('rlLockReset'),
    icon: document.getElementById('rlLockIcon'),
    spec: document.getElementById('rlLockSpec'),
    badge: document.getElementById('rlLockBadge')
  };

  function renderLock() {
    const on = lk.latched && !lk.stopPr;
    const afterStop = lk.stopPr ? 'off' : (on ? 'live' : 'standby');
    lEls.svg.innerHTML = `
      <svg viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg">
        <text x="48" y="24" class="svg-label-bold" fill="#f59e0b">+24V</text>
        <text x="632" y="24" class="svg-label-bold" fill="#94a3b8">0V</text>
        ${wire('M 48 34 L 48 220', on ? 'live' : 'standby')}
        ${wire('M 632 34 L 632 220', on ? 'live' : 'off')}

        <!-- NW1: Stop PB -> Start PB || R1-NO Latch -> R1 Coil -->
        ${wire('M 48 80 L 125 80', on ? 'live' : 'standby')}
        ${drawPB(125, 80, 'Stop PB', 'NC', 'NC', lk.stopPr, on)}
        ${wire('M 151 80 L 290 80', afterStop)}
        ${drawPB(290, 80, 'Start PB', 'NO', 'NO', lk.startPr, on)}

        <!-- Parallel R1-NO Holding Branch -->
        ${wire('M 235 80 L 235 148 L 294 148', on ? 'live' : afterStop)}
        <g>
          <line x1="294" y1="134" x2="294" y2="162" stroke="${on ? '#34d399' : '#64748b'}" stroke-width="3"/>
          <line x1="312" y1="134" x2="312" y2="162" stroke="${on ? '#34d399' : '#64748b'}" stroke-width="3"/>
          ${on ? `<line x1="294" y1="148" x2="312" y2="148" stroke="#34d399" stroke-width="3"/>` : ''}
          <text x="303" y="124" class="svg-label-bold" fill="${on ? '#34d399' : '#94a3b8'}">R1-NO (Lock)</text>
          <text x="303" y="176" class="svg-label" fill="${on ? '#34d399' : '#64748b'}">${on ? 'HOLDING ON' : 'OPEN'}</text>
        </g>
        ${wire('M 312 148 L 380 148 L 380 80', on ? 'live' : 'off')}

        ${wire('M 316 80 L 518 80', on ? 'live' : 'off')}
        <g>
          ${on ? `<circle cx="540" cy="80" r="26" fill="rgba(16,185,129,0.2)"/>` : ''}
          <circle cx="540" cy="80" r="19" fill="#111c32" stroke="${on ? '#34d399' : '#475569'}" stroke-width="2.5"/>
          <text x="540" y="84" class="svg-label-bold" fill="${on ? '#34d399' : '#94a3b8'}">R1</text>
          <text x="540" y="50" class="svg-label-bold">Relay Coil</text>
          <text x="540" y="114" class="svg-label" fill="${on ? '#34d399' : '#64748b'}">${on ? 'LATCHED' : 'OFF'}</text>
        </g>
        ${wire('M 559 80 L 632 80', on ? 'live' : 'off')}

        <!-- NW2: R1-NO Output Load Lamp -->
        ${wire('M 48 202 L 294 202', on ? 'live' : 'standby')}
        <line x1="294" y1="190" x2="294" y2="214" stroke="${on ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="312" y1="190" x2="312" y2="214" stroke="${on ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${on ? `<line x1="294" y1="202" x2="312" y2="202" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="303" y="185" class="svg-label">R1 Aux</text>
        ${wire('M 312 202 L 522 202', on ? 'live' : 'off')}
        <circle cx="540" cy="202" r="16" fill="${on ? '#facc15' : '#1e293b'}" stroke="${on ? '#fef08a' : '#475569'}" stroke-width="2"/>
        <text x="540" y="206" class="svg-label-bold" fill="${on ? '#0f172a' : '#94a3b8'}">LD</text>
        ${wire('M 556 202 L 632 202', on ? 'live' : 'off')}
      </svg>
    `;

    lEls.banner.className = `status-banner ${on ? 'running' : 'standby'}`;
    lEls.text.textContent = on
      ? 'RELAY R1 LOCKED (LATCHED) — Even after releasing Start PB, R1-NO keeps current flowing!'
      : 'STANDBY — Press Start PB to energize & self-lock Relay R1.';
    lEls.right.textContent = on ? 'R1: LOCKED ON' : 'R1: OFF';
    lEls.state.className = `canvas-state ${on ? 'is-live' : ''}`;
    lEls.state.textContent = on ? 'RELAY R1: LOCKED (HOLDING)' : 'RELAY R1: DE-ENERGIZED';
    lEls.flow.className = `flow-terminal ${on ? '' : 'standby'}`;
    lEls.flow.textContent = on
      ? 'LATCH PATH: +24V -> Stop PB (NC) -> R1-NO (Holding Lock) -> R1 Coil -> Load ON'
      : 'WAITING: +24V -> Stop PB (NC) -> Waiting for Start PB (NO) press.';

    lEls.icon.className = `motor-rotor ${on ? 'running' : ''}`;
    lEls.spec.textContent = on ? 'LOCKED ON · Coil 24V · Load Energized' : 'UNLOCKED · Coil 0V · Load OFF';
    lEls.badge.className = `motor-badge ${on ? 'run' : ''}`;
    lEls.badge.textContent = on ? 'LOCKED' : 'OFF';
  }

  lEls.btnStart.addEventListener('click', () => {
    lk.startPr = true; lk.latched = true;
    lEls.btnStart.classList.add('is-pressed');
    renderLock();
    setTimeout(() => { lk.startPr = false; lEls.btnStart.classList.remove('is-pressed'); renderLock(); }, 350);
  });
  lEls.btnStop.addEventListener('click', () => {
    lk.stopPr = true; lk.latched = false;
    lEls.btnStop.classList.add('is-pressed');
    renderLock();
    setTimeout(() => { lk.stopPr = false; lEls.btnStop.classList.remove('is-pressed'); renderLock(); }, 350);
  });
  lEls.btnReset.addEventListener('click', () => { lk.latched = false; renderLock(); });
  renderLock();

  // ==========================================================================
  // SLIDE 2: 3-RELAY PRIORITY SELF-INTERLOCKING
  // Exact User Logic:
  //   - Press PB1 -> Relay 1 AND Relay 2 BOTH turn ON & latch!
  //   - Press PB3 -> Relay 3 turns ON & latches, and R3-NC immediately cuts OFF Relay 1 & Relay 2!
  // ==========================================================================
  const il = { r1: false, r2: false, r3: false, pb1Pr: false, pb3Pr: false, stopPr: false };
  const iEls = {
    svg: document.getElementById('rlIntSvg'),
    banner: document.getElementById('rlIntBanner'),
    text: document.getElementById('rlIntText'),
    right: document.getElementById('rlIntRight'),
    state: document.getElementById('rlIntCanvasState'),
    flow: document.getElementById('rlIntFlow'),
    btn1: document.getElementById('btnRlInt1'),
    btn3: document.getElementById('btnRlInt3'),
    btnStop: document.getElementById('btnRlIntStop'),
    btnReset: document.getElementById('rlIntReset'),
    led1: document.getElementById('ledIntR1'),
    led2: document.getElementById('ledIntR2'),
    led3: document.getElementById('ledIntR3'),
    txtNc: document.getElementById('txtIntR3Nc'),
    txtGrp: document.getElementById('txtIntGroup')
  };

  function renderInterlock() {
    const anyOn = il.r1 || il.r2 || il.r3;
    const feed = il.stopPr ? 'off' : (anyOn ? 'live' : 'standby');

    iEls.svg.innerHTML = `
      <svg viewBox="0 0 680 260" xmlns="http://www.w3.org/2000/svg">
        <text x="44" y="22" class="svg-label-bold" fill="#f59e0b">+24V</text>
        <text x="636" y="22" class="svg-label-bold" fill="#94a3b8">0V</text>
        ${wire('M 44 30 L 44 242', anyOn ? 'live' : 'standby')}
        ${wire('M 636 30 L 636 242', anyOn ? 'live' : 'off')}

        <!-- Master Stop PB -->
        ${wire('M 44 64 L 84 64', anyOn ? 'live' : 'standby')}
        ${drawPB(84, 64, 'STOP', 'NC', 'NC', il.stopPr, anyOn)}
        ${wire('M 110 64 L 154 64', feed)}
        ${wire('M 154 64 L 154 218', feed)}

        <!-- NW1: PB1 / R1 Latch -> R3-NC Interlock -> R1 Coil -->
        ${wire('M 154 64 L 222 64', il.r1 ? 'live' : feed)}
        ${drawPB(222, 64, 'PB1 (R1)', il.r1 ? 'LATCHED' : 'NO', 'NO', il.pb1Pr || il.r1, il.r1)}
        ${wire('M 248 64 L 386 64', il.r1 ? 'live' : 'off')}
        <!-- R3-NC Cut-Off Interlock -->
        <g>
          <line x1="386" y1="51" x2="386" y2="77" stroke="${il.r3 ? '#ef4444' : (il.r1 ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          <line x1="404" y1="51" x2="404" y2="77" stroke="${il.r3 ? '#ef4444' : (il.r1 ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          ${!il.r3 ? `<line x1="384" y1="75" x2="406" y2="53" stroke="${il.r1 ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
          <text x="395" y="42" class="svg-label-bold">R3-NC</text>
          <text x="395" y="90" class="svg-label" fill="${il.r3 ? '#ef4444' : '#34d399'}">${il.r3 ? 'CUT OPEN' : 'CLOSED'}</text>
        </g>
        ${wire('M 404 64 L 534 64', il.r1 ? 'live' : 'off')}
        <circle cx="552" cy="64" r="17" fill="#111c32" stroke="${il.r1 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="68" class="svg-label-bold" fill="${il.r1 ? '#34d399' : '#94a3b8'}">R1</text>
        ${wire('M 569 64 L 636 64', il.r1 ? 'live' : 'off')}

        <!-- NW2: R1-NO -> R3-NC -> R2 Coil (Turns ON automatically with R1!) -->
        ${wire('M 154 142 L 226 142', il.r2 ? 'live' : feed)}
        <g>
          <line x1="226" y1="129" x2="226" y2="155" stroke="${il.r1 ? '#34d399' : '#64748b'}" stroke-width="3"/>
          <line x1="244" y1="129" x2="244" y2="155" stroke="${il.r1 ? '#34d399' : '#64748b'}" stroke-width="3"/>
          ${il.r1 ? `<line x1="226" y1="142" x2="244" y2="142" stroke="#34d399" stroke-width="3"/>` : ''}
          <text x="235" y="120" class="svg-label-bold">R1-NO</text>
          <text x="235" y="168" class="svg-label">${il.r1 ? 'DRIVES R2' : 'OPEN'}</text>
        </g>
        ${wire('M 244 142 L 386 142', il.r2 ? 'live' : 'off')}
        <g>
          <line x1="386" y1="129" x2="386" y2="155" stroke="${il.r3 ? '#ef4444' : (il.r2 ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          <line x1="404" y1="129" x2="404" y2="155" stroke="${il.r3 ? '#ef4444' : (il.r2 ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          ${!il.r3 ? `<line x1="384" y1="153" x2="406" y2="131" stroke="${il.r2 ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
          <text x="395" y="120" class="svg-label-bold">R3-NC</text>
        </g>
        ${wire('M 404 142 L 534 142', il.r2 ? 'live' : 'off')}
        <circle cx="552" cy="142" r="17" fill="#111c32" stroke="${il.r2 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="146" class="svg-label-bold" fill="${il.r2 ? '#34d399' : '#94a3b8'}">R2</text>
        ${wire('M 569 142 L 636 142', il.r2 ? 'live' : 'off')}

        <!-- NW3: PB3 / R3 Priority Latch -> R3 Coil -->
        ${wire('M 154 218 L 222 218', il.r3 ? 'live' : feed)}
        ${drawPB(222, 218, 'PB3 (R3)', il.r3 ? 'PRIORITY ON' : 'NO', 'NO', il.pb3Pr || il.r3, il.r3)}
        ${wire('M 248 218 L 534 218', il.r3 ? 'live' : 'off')}
        <circle cx="552" cy="218" r="17" fill="#111c32" stroke="${il.r3 ? '#f59e0b' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="222" class="svg-label-bold" fill="${il.r3 ? '#fbbf24' : '#94a3b8'}">R3</text>
        ${wire('M 569 218 L 636 218', il.r3 ? 'live' : 'off')}
      </svg>
    `;

    iEls.led1.className = `led ${il.r1 ? 'on-green' : ''}`;
    iEls.led2.className = `led ${il.r2 ? 'on-green' : ''}`;
    iEls.led3.className = `led ${il.r3 ? 'on-amber' : ''}`;
    iEls.txtNc.textContent = il.r3 ? 'OPEN (CUT R1 & R2)' : 'CLOSED';
    iEls.txtNc.style.color = il.r3 ? '#dc2626' : '#059669';
    iEls.txtGrp.textContent = il.r3 ? 'ONLY R3 ON' : (il.r1 ? 'R1 + R2 ON' : 'NONE');
    iEls.right.textContent = `R1:${il.r1 ? 1 : 0} · R2:${il.r2 ? 1 : 0} · R3:${il.r3 ? 1 : 0}`;

    if (il.r3) {
      iEls.banner.className = 'status-banner standby';
      iEls.text.textContent = 'PRIORITY R3 ACTIVE — R3-NC opened and immediately turned OFF both R1 & R2! Only R3 is running.';
      iEls.state.className = 'canvas-state';
      iEls.state.textContent = 'ONLY RELAY R3 ON (R1 & R2 INTERLOCKED OFF)';
      iEls.flow.className = 'flow-terminal standby';
      iEls.flow.textContent = 'PRIORITY OVERRIDE: PB3 latched R3 -> R3-NC contacts opened -> R1 & R2 dropped to 0V!';
    } else if (il.r1 && il.r2) {
      iEls.banner.className = 'status-banner running';
      iEls.text.textContent = 'GROUP 1 ACTIVE — Pressing PB1 turned ON & latched BOTH Relay 1 and Relay 2! Now try pressing PB3.';
      iEls.state.className = 'canvas-state is-live';
      iEls.state.textContent = 'RELAY R1 & R2: BOTH RUNNING (R3: OFF)';
      iEls.flow.className = 'flow-terminal';
      iEls.flow.textContent = 'LIVE FLOW: PB1 latched R1 -> R1-NO energized R2 -> Both R1 & R2 ON through closed R3-NC.';
    } else {
      iEls.banner.className = 'status-banner standby';
      iEls.text.textContent = 'STANDBY — Press PB1 to turn ON both R1 & R2, then press PB3 to see R3 cut off R1 & R2.';
      iEls.state.className = 'canvas-state';
      iEls.state.textContent = 'ALL RELAYS: OFF';
      iEls.flow.className = 'flow-terminal standby';
      iEls.flow.textContent = 'INTERLOCK READY: Press PB1 (R1+R2 ON) or PB3 (R3 Priority ON).';
    }
  }

  iEls.btn1.addEventListener('click', () => {
    il.pb1Pr = true;
    iEls.btn1.classList.add('is-pressed');
    if (!il.r3) {
      il.r1 = true;
      il.r2 = true;
    }
    renderInterlock();
    setTimeout(() => { il.pb1Pr = false; iEls.btn1.classList.remove('is-pressed'); renderInterlock(); }, 340);
  });

  iEls.btn3.addEventListener('click', () => {
    il.pb3Pr = true;
    iEls.btn3.classList.add('is-pressed');
    il.r3 = true;
    il.r1 = false; // R3-NC immediately cuts R1 & R2!
    il.r2 = false;
    renderInterlock();
    setTimeout(() => { il.pb3Pr = false; iEls.btn3.classList.remove('is-pressed'); renderInterlock(); }, 340);
  });

  iEls.btnStop.addEventListener('click', () => {
    il.stopPr = true;
    iEls.btnStop.classList.add('is-pressed');
    il.r1 = false; il.r2 = false; il.r3 = false;
    renderInterlock();
    setTimeout(() => { il.stopPr = false; iEls.btnStop.classList.remove('is-pressed'); renderInterlock(); }, 340);
  });

  iEls.btnReset.addEventListener('click', () => {
    il.r1 = false; il.r2 = false; il.r3 = false;
    renderInterlock();
  });

  renderInterlock();
})();
