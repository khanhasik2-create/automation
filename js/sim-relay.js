// ============================================================================
// MODULE 3: RELAY LOGIC
// Slide 1: Relay Locking / Holding (Latching) Circuit
// Slide 2: 3-Relay Priority Self-Interlocking (PB1 -> R1+R2 ON | PB3 -> R3 cuts R1+R2)
// ============================================================================
(function () {
  function wire(d, mode) {
    if (mode === 'live') {
      const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
      return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
    }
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

  // ==========================================================================
  // SLIDE 3: ATS (AUTOMATIC TRANSFER SWITCH — MAIN GRID <-> STANDBY GENERATOR)
  // ==========================================================================
  const ats = {
    gridOk: true,
    genStarting: false,
    genReady: false,
    warmupSec: 0,
    warmupTarget: 3.0
  };

  const aEls = {
    svg: document.getElementById('atsSvg'),
    banner: document.getElementById('atsBanner'),
    text: document.getElementById('atsText'),
    right: document.getElementById('atsRight'),
    state: document.getElementById('atsCanvasState'),
    flow: document.getElementById('atsFlow'),
    btnCut: document.getElementById('btnAtsCutGrid'),
    btnRestore: document.getElementById('btnAtsRestoreGrid'),
    btnReset: document.getElementById('atsReset'),
    ledGrid: document.getElementById('ledAtsGrid'),
    ledGen: document.getElementById('ledAtsGen'),
    ledKmGrid: document.getElementById('ledAtsKmGrid'),
    ledKmGen: document.getElementById('ledAtsKmGen'),
    icon: document.getElementById('atsLoadIcon'),
    spec: document.getElementById('atsLoadSpec'),
    badge: document.getElementById('atsLoadBadge')
  };

  if (aEls.svg) {
    function wireSync(d, mode) {
      if (mode === 'live') {
        const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
        return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
      }
      if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
      if (mode === 'fault') return `<path d="${d}" class="wire-fault"/>`;
      return `<path d="${d}" class="wire-off"/>`;
    }

    function renderAts() {
      const kmGrid = ats.gridOk;
      const kmGen = !ats.gridOk && ats.genReady;
      const loadPowered = kmGrid || kmGen;
      const pct = Math.min(100, (ats.warmupSec / ats.warmupTarget) * 100);

      aEls.svg.innerHTML = `
        <svg viewBox="0 0 680 260" xmlns="http://www.w3.org/2000/svg">
          <!-- Left Source: Utility Main Grid -->
          <rect x="42" y="16" width="176" height="58" rx="10" fill="#111c32" stroke="${ats.gridOk ? '#10b981' : '#ef4444'}" stroke-width="2"/>
          <text x="130" y="38" class="svg-label-bold" fill="${ats.gridOk ? '#34d399' : '#f87171'}">UTILITY MAIN GRID</text>
          <text x="130" y="56" class="svg-label" fill="${ats.gridOk ? '#cbd5e1' : '#f87171'}">${ats.gridOk ? '415V 50Hz · NORMAL' : '0V · BLACKOUT / FAILED'}</text>

          <!-- Right Source: Standby Generator -->
          <rect x="462" y="16" width="176" height="58" rx="10" fill="#111c32" stroke="${kmGen ? '#10b981' : (ats.genStarting ? '#f59e0b' : '#475569')}" stroke-width="2"/>
          <text x="550" y="38" class="svg-label-bold" fill="${kmGen ? '#34d399' : (ats.genStarting ? '#fbbf24' : '#94a3b8')}">STANDBY GENERATOR</text>
          <text x="550" y="56" class="svg-label" fill="${kmGen ? '#34d399' : (ats.genStarting ? '#fbbf24' : '#64748b')}">${kmGen ? '415V · SUPPLYING LOAD' : (ats.genStarting ? `WARMING UP (${ats.warmupSec.toFixed(1)}s/${ats.warmupTarget}s)` : 'STANDBY (OFF)')}</text>

          <!-- Feed Lines down to Contactors -->
          ${wireSync('M 130 74 L 130 112', ats.gridOk ? 'live' : 'fault')}
          ${wireSync('M 550 74 L 550 112', kmGen ? 'live' : (ats.genStarting ? 'standby' : 'off'))}

          <!-- KM_GRID Contactor Block -->
          <rect x="74" y="112" width="112" height="54" rx="9" fill="#060b14" stroke="${kmGrid ? '#10b981' : '#475569'}" stroke-width="2"/>
          <line x1="130" y1="118" x2="${kmGrid ? 130 : 114}" y2="152" stroke="${kmGrid ? '#34d399' : '#64748b'}" stroke-width="3.5" stroke-linecap="round"/>
          <text x="130" y="104" class="svg-label-bold" fill="${kmGrid ? '#34d399' : '#94a3b8'}">KM_GRID (${kmGrid ? 'CLOSED' : 'OPEN'})</text>

          <!-- KM_GEN Contactor Block -->
          <rect x="494" y="112" width="112" height="54" rx="9" fill="#060b14" stroke="${kmGen ? '#10b981' : '#475569'}" stroke-width="2"/>
          <line x1="550" y1="118" x2="${kmGen ? 550 : 534}" y2="152" stroke="${kmGen ? '#34d399' : '#64748b'}" stroke-width="3.5" stroke-linecap="round"/>
          <text x="550" y="104" class="svg-label-bold" fill="${kmGen ? '#34d399' : '#94a3b8'}">KM_GEN (${kmGen ? 'CLOSED' : 'OPEN'})</text>

          <!-- Center Mechanical + Electrical Interlock Bar & Transfer Timer -->
          <line x1="186" y1="139" x2="494" y2="139" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/>
          <rect x="255" y="108" width="170" height="58" rx="9" fill="#111c32" stroke="${ats.genStarting ? '#f59e0b' : '#334155'}" stroke-width="1.8"/>
          <text x="340" y="126" class="svg-label-bold" fill="#fbbf24">ATS INTERLOCK</text>
          <text x="340" y="140" class="svg-label" fill="#cbd5e1">${ats.genStarting ? `Transfer Delay: ${ats.warmupSec.toFixed(1)}s / 3.0s` : 'Prevents Grid-Gen Short'}</text>
          <rect x="275" y="149" width="130" height="6" rx="3" fill="#1e293b"/>
          <rect x="275" y="149" width="${(1.3 * pct).toFixed(1)}" height="6" rx="3" fill="${kmGen ? '#10b981' : '#f59e0b'}"/>

          <!-- Output Lines Merging into Common Factory Load Bus -->
          ${wireSync('M 130 166 L 130 202 L 340 202', kmGrid ? 'live' : 'off')}
          ${wireSync('M 550 166 L 550 202 L 340 202', kmGen ? 'live' : 'off')}
          ${wireSync('M 340 202 L 340 218', loadPowered ? 'live' : 'off')}

          <!-- Factory Load Bus -->
          <rect x="205" y="218" width="270" height="34" rx="8" fill="#060b14" stroke="${loadPowered ? '#10b981' : '#ef4444'}" stroke-width="2"/>
          <text x="340" y="239" class="svg-label-bold" fill="${loadPowered ? '#34d399' : '#f87171'}">${kmGrid ? 'LOAD BUS: POWERED BY MAIN GRID' : (kmGen ? 'LOAD BUS: POWERED BY GENERATOR' : 'LOAD BUS: TRANSFER IN PROGRESS...')}</text>
        </svg>
      `;

      aEls.ledGrid.className = `led ${ats.gridOk ? 'on-green' : 'on-red'}`;
      aEls.ledGen.className = `led ${kmGen ? 'on-green' : (ats.genStarting ? 'on-amber' : '')}`;
      aEls.ledKmGrid.className = `led ${kmGrid ? 'on-green' : ''}`;
      aEls.ledKmGen.className = `led ${kmGen ? 'on-green' : ''}`;

      if (kmGrid) {
        aEls.banner.className = 'status-banner running';
        aEls.text.textContent = 'MAIN GRID NORMAL — Load powered by Utility Grid (KM_GRID Closed, KM_GEN Interlocked Open).';
        aEls.right.textContent = 'SOURCE: MAIN GRID';
        aEls.state.className = 'canvas-state is-live'; aEls.state.textContent = 'LOAD BUS: POWERED BY MAIN GRID (415V)';
        aEls.flow.className = 'flow-terminal'; aEls.flow.textContent = 'ATS NORMAL: Grid Voltage Relay OK -> KM_GRID Closed -> KM_GRID-NC locks out Generator Contactor.';
        aEls.icon.className = 'motor-rotor running'; aEls.spec.textContent = 'MAIN GRID · 415V 50Hz · Normal'; aEls.badge.className = 'motor-badge run'; aEls.badge.textContent = 'GRID';
      } else if (ats.genStarting) {
        aEls.banner.className = 'status-banner standby';
        aEls.textContent = `GRID FAILED! KM_GRID dropped — Standby Generator warming up (${ats.warmupSec.toFixed(1)}s / 3.0s) before transfer...`;
        aEls.right.textContent = 'TRANSFERRING...';
        aEls.state.className = 'canvas-state'; aEls.state.textContent = 'GENERATOR WARMING UP (3s DELAY)';
        aEls.flow.className = 'flow-terminal standby'; aEls.flow.textContent = 'ATS SEQUENCE: Grid Lost -> KM_GRID Opened -> Auto-Crank Generator -> Waiting 3s voltage stabilize.';
        aEls.icon.className = 'motor-rotor fault'; aEls.spec.textContent = 'TRANSFER DELAY · Warm-up active'; aEls.badge.className = 'motor-badge fault'; aEls.badge.textContent = 'WAIT';
      } else {
        aEls.banner.className = 'status-banner running';
        aEls.textContent = 'GENERATOR ONLINE — KM_GEN Closed! Load restored by Standby Generator until Main Grid returns.';
        aEls.right.textContent = 'SOURCE: GENERATOR';
        aEls.state.className = 'canvas-state is-live'; aEls.state.textContent = 'LOAD BUS: POWERED BY GENERATOR (415V)';
        aEls.flow.className = 'flow-terminal'; aEls.flow.textContent = 'ATS BACKUP ACTIVE: KM_GEN Closed -> Load Restored! Click "Restore Main Grid" to auto-transfer back.';
        aEls.icon.className = 'motor-rotor running spin-cw'; aEls.spec.textContent = 'GENERATOR · 415V 50Hz · Backup Active'; aEls.badge.className = 'motor-badge run'; aEls.badge.textContent = 'GEN';
      }
    }

    setInterval(() => {
      if (!ats.gridOk && ats.genStarting) {
        ats.warmupSec += 0.1;
        if (ats.warmupSec >= ats.warmupTarget) {
          ats.warmupSec = ats.warmupTarget;
          ats.genStarting = false;
          ats.genReady = true;
        }
        renderAts();
      }
    }, 100);

    aEls.btnCut.addEventListener('click', () => {
      if (!ats.gridOk) return;
      ats.gridOk = false; ats.genStarting = true; ats.genReady = false; ats.warmupSec = 0;
      renderAts();
    });
    aEls.btnRestore.addEventListener('click', () => {
      ats.gridOk = true; ats.genStarting = false; ats.genReady = false; ats.warmupSec = 0;
      renderAts();
    });
    aEls.btnReset.addEventListener('click', () => {
      ats.gridOk = true; ats.genStarting = false; ats.genReady = false; ats.warmupSec = 0;
      renderAts();
    });
    renderAts();
  }

  // ==========================================================================
  // SLIDE 4: SAFETY E-STOP RELAY & FAULT ALARM ACKNOWLEDGE (SILENCE BUZZER)
  // ==========================================================================
  const alm = { running: false, fault: false, ack: false, estop: false, pulse: false };
  const mEls = {
    svg: document.getElementById('almSvg'),
    banner: document.getElementById('almBanner'),
    text: document.getElementById('almText'),
    right: document.getElementById('almRight'),
    state: document.getElementById('almCanvasState'),
    flow: document.getElementById('almFlow'),
    btnStart: document.getElementById('btnAlmStart'),
    btnFault: document.getElementById('btnAlmFault'),
    btnAck: document.getElementById('btnAlmAck'),
    btnEstop: document.getElementById('btnAlmEstop'),
    btnReset: document.getElementById('almReset'),
    icon: document.getElementById('almIcon'),
    spec: document.getElementById('almSpec'),
    badge: document.getElementById('almBadge')
  };

  if (mEls.svg) {
    function renderAlarm() {
      const runOk = alm.running && !alm.fault && !alm.estop;
      const redOn = alm.fault || alm.estop;
      const buzzOn = redOn && !alm.ack;

      mEls.svg.innerHTML = `
        <svg viewBox="0 0 680 245" xmlns="http://www.w3.org/2000/svg">
          <text x="44" y="22" class="svg-label-bold" fill="#f59e0b">+24V</text>
          <text x="636" y="22" class="svg-label-bold" fill="#94a3b8">0V</text>
          ${wire('M 44 30 L 44 228', runOk ? 'live' : (redOn ? 'fault' : 'standby'))}
          ${wire('M 636 30 L 636 228', runOk || redOn ? 'live' : 'off')}

          <!-- NW1: E-Stop NC -> Fault NC -> Start/Run -> Green Run Lamp & Motor -->
          ${wire('M 44 62 L 118 62', alm.estop ? 'fault' : (runOk ? 'live' : 'standby'))}
          <line x1="118" y1="50" x2="118" y2="74" stroke="${alm.estop ? '#ef4444' : '#34d399'}" stroke-width="3"/>
          <line x1="136" y1="50" x2="136" y2="74" stroke="${alm.estop ? '#ef4444' : '#34d399'}" stroke-width="3"/>
          ${!alm.estop ? `<line x1="116" y1="72" x2="138" y2="52" stroke="#34d399" stroke-width="2.4"/>` : ''}
          <text x="127" y="42" class="svg-label-bold" fill="${alm.estop ? '#ef4444' : '#e2e8f0'}">E-STOP NC</text>

          ${wire('M 136 62 L 260 62', alm.estop ? 'off' : (runOk ? 'live' : 'standby'))}
          <line x1="260" y1="50" x2="260" y2="74" stroke="${alm.fault ? '#ef4444' : (runOk ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          <line x1="278" y1="50" x2="278" y2="74" stroke="${alm.fault ? '#ef4444' : (runOk ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
          ${!alm.fault ? `<line x1="258" y1="72" x2="280" y2="52" stroke="${runOk ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
          <text x="269" y="42" class="svg-label-bold">R_FLT (NC)</text>

          ${wire('M 278 62 L 515 62', runOk ? 'live' : 'off')}
          <circle cx="536" cy="62" r="18" fill="${runOk ? '#10b981' : '#111c32'}" stroke="${runOk ? '#6ee7b7' : '#475569'}" stroke-width="2.4"/>
          <text x="536" y="66" class="svg-label-bold" fill="${runOk ? '#0f172a' : '#94a3b8'}">RUN</text>
          ${wire('M 554 62 L 636 62', runOk ? 'live' : 'off')}

          <!-- NW2: Fault / E-Stop -> Red Alarm Lamp (Latched) -->
          ${wire('M 44 138 L 260 138', redOn ? 'fault' : 'standby')}
          <line x1="260" y1="126" x2="260" y2="150" stroke="${redOn ? '#ef4444' : '#64748b'}" stroke-width="3"/>
          <line x1="278" y1="126" x2="278" y2="150" stroke="${redOn ? '#ef4444' : '#64748b'}" stroke-width="3"/>
          ${redOn ? `<line x1="260" y1="138" x2="278" y2="138" stroke="#ef4444" stroke-width="3"/>` : ''}
          <text x="269" y="118" class="svg-label-bold">FLT / ESTOP</text>
          ${wire('M 278 138 L 515 138', redOn ? 'fault' : 'off')}
          ${redOn && alm.pulse ? `<circle cx="536" cy="138" r="25" fill="rgba(239,68,68,0.32)"/>` : ''}
          <circle cx="536" cy="138" r="18" fill="${redOn ? '#ef4444' : '#111c32'}" stroke="${redOn ? '#fca5a5' : '#475569'}" stroke-width="2.4"/>
          <text x="536" y="142" class="svg-label-bold" fill="${redOn ? '#ffffff' : '#94a3b8'}">RED</text>
          ${wire('M 554 138 L 636 138', redOn ? 'fault' : 'off')}

          <!-- NW3: Fault -> R_ACK (NC) -> Alarm Horn / Buzzer -->
          ${wire('M 44 212 L 260 212', buzzOn ? 'fault' : (redOn ? 'standby' : 'off'))}
          <line x1="260" y1="200" x2="260" y2="224" stroke="${alm.ack ? '#f59e0b' : (buzzOn ? '#ef4444' : '#64748b')}" stroke-width="3"/>
          <line x1="278" y1="200" x2="278" y2="224" stroke="${alm.ack ? '#f59e0b' : (buzzOn ? '#ef4444' : '#64748b')}" stroke-width="3"/>
          ${!alm.ack ? `<line x1="258" y1="222" x2="280" y2="202" stroke="${buzzOn ? '#ef4444' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
          <text x="269" y="192" class="svg-label-bold">R_ACK (NC)</text>
          <text x="269" y="236" class="svg-label" fill="${alm.ack ? '#fbbf24' : '#94a3b8'}">${alm.ack ? 'SILENCED' : 'ARMED'}</text>
          ${wire('M 278 212 L 502 212', buzzOn ? 'fault' : 'off')}
          <rect x="502" y="194" width="68" height="36" rx="8" fill="${buzzOn ? '#ef4444' : '#111c32'}" stroke="${buzzOn ? '#fca5a5' : '#475569'}" stroke-width="2"/>
          <text x="536" y="216" class="svg-label-bold" fill="${buzzOn ? '#ffffff' : '#94a3b8'}">${buzzOn ? 'BEEP!' : 'HORN'}</text>
          ${wire('M 570 212 L 636 212', buzzOn ? 'fault' : 'off')}
        </svg>
      `;

      mEls.btnEstop.className = `ctrl-btn ${alm.estop ? 'btn-danger-outline active' : 'btn-stop'}`;
      mEls.btnEstop.textContent = alm.estop ? 'E-STOP: ENGAGED!' : 'E-STOP (Mushroom NC)';

      if (redOn) {
        mEls.banner.className = alm.ack ? 'status-banner standby' : 'status-banner fault';
        mEls.text.textContent = alm.ack
          ? 'ALARM ACKNOWLEDGED — Buzzer silenced via R_ACK-NC, Red Fault Lamp remains ON until Reset!'
          : (alm.estop ? 'EMERGENCY STOP ENGAGED — Machine cut off immediately! Horn & Red Alarm ACTIVE!' : 'FAULT TRIPPED — Machine stopped, Red Alarm & Horn ACTIVE! Press Silence Buzzer to acknowledge.');
        mEls.right.textContent = alm.ack ? 'ACK · SILENCED' : 'ALARM ACTIVE!';
        mEls.state.className = `canvas-state ${alm.ack ? '' : 'is-fault'}`;
        mEls.state.textContent = alm.ack ? 'FAULT LATCHED · BUZZER SILENCED' : 'TRIPPED · RED LAMP + HORN ON';
        mEls.flow.className = `flow-terminal ${alm.ack ? 'standby' : 'fault'}`;
        mEls.flow.textContent = alm.ack ? 'ACK RELAY: R_ACK-NC opened horn circuit while Fault Lamp stays latched for safety.' : 'FAULT ACTIVE: Press "Silence Buzzer (Ack)" to mute horn, or "Reset All" to clear.';
        mEls.icon.className = 'motor-rotor fault'; mEls.icon.textContent = 'FLT';
        mEls.spec.textContent = `GREEN: OFF · RED: ON · BUZZER: ${buzzOn ? 'SOUNDING' : 'SILENCED'}`;
        mEls.badge.className = 'motor-badge fault'; mEls.badge.textContent = buzzOn ? 'ALARM' : 'ACK';
      } else if (runOk) {
        mEls.banner.className = 'status-banner running';
        mEls.text.textContent = 'MACHINE RUNNING NORMALLY — Green Run Lamp ON, E-Stop NC & Fault Relay Healthy.';
        mEls.right.textContent = 'STATUS: RUN';
        mEls.state.className = 'canvas-state is-live'; mEls.state.textContent = 'MACHINE: RUNNING · ALARM: NORMAL';
        mEls.flow.className = 'flow-terminal'; mEls.flow.textContent = 'NORMAL RUN: +24V -> E-STOP (NC) -> R_FLT (NC) -> RUN Coil & Green Lamp ON.';
        mEls.icon.className = 'motor-rotor running spin-cw'; mEls.icon.textContent = 'RUN';
        mEls.spec.textContent = 'GREEN: ON · RED: OFF · BUZZER: OFF';
        mEls.badge.className = 'motor-badge run'; mEls.badge.textContent = 'RUN';
      } else {
        mEls.banner.className = 'status-banner standby';
        mEls.text.textContent = 'SYSTEM READY — Press Start Machine, then test Fault Trip, Buzzer Silence & E-Stop.';
        mEls.right.textContent = 'STATUS: IDLE';
        mEls.state.className = 'canvas-state'; mEls.state.textContent = 'MACHINE: STANDBY · ALARM: NORMAL';
        mEls.flow.className = 'flow-terminal standby'; mEls.flow.textContent = 'SAFETY READY: E-Stop NC closed, Fault Relay clear.';
        mEls.icon.className = 'motor-rotor'; mEls.icon.textContent = 'OK';
        mEls.spec.textContent = 'GREEN: OFF · RED: OFF · BUZZER: OFF';
        mEls.badge.className = 'motor-badge'; mEls.badge.textContent = 'IDLE';
      }
    }

    setInterval(() => {
      if (alm.fault || alm.estop) { alm.pulse = !alm.pulse; renderAlarm(); }
    }, 450);

    mEls.btnStart.addEventListener('click', () => { if (!alm.fault && !alm.estop) alm.running = true; renderAlarm(); });
    mEls.btnFault.addEventListener('click', () => { alm.fault = true; alm.running = false; alm.ack = false; renderAlarm(); });
    mEls.btnAck.addEventListener('click', () => { if (alm.fault || alm.estop) alm.ack = true; renderAlarm(); });
    mEls.btnEstop.addEventListener('click', () => { alm.estop = !alm.estop; if (alm.estop) { alm.running = false; alm.ack = false; } renderAlarm(); });
    mEls.btnReset.addEventListener('click', () => { alm.running = false; alm.fault = false; alm.ack = false; alm.estop = false; renderAlarm(); });
    renderAlarm();
  }

  // ==========================================================================
  // SLIDE 5: SINGLE PUSH BUTTON (1-PB) START / STOP LATCHING RELAY + BULB/LOAD
  // 1st Press PB1 -> K1 Set Pulse -> K3 Latches ON (stays ON after PB1 release!)
  // 2nd Press PB1 -> K2 Reset Pulse -> K2-NC cuts K3 Latch -> Load turns OFF!
  // ==========================================================================
  const tog = { k1: false, k2: false, k3: false, pbPr: false, presses: 0, loadType: 'bulb', fanAngle: 0 };
  const tEls = {
    svg: document.getElementById('togSvg'),
    banner: document.getElementById('togBanner'),
    text: document.getElementById('togText'),
    right: document.getElementById('togRight'),
    state: document.getElementById('togCanvasState'),
    flow: document.getElementById('togFlow'),
    btnPb: document.getElementById('btnTogPb'),
    btnReset: document.getElementById('togReset'),
    btnBulb: document.getElementById('btnTogBulb'),
    btnFan: document.getElementById('btnTogFan'),
    btnMotor: document.getElementById('btnTogMotor'),
    ledK1: document.getElementById('ledTogK1'),
    ledK2: document.getElementById('ledTogK2'),
    ledK3: document.getElementById('ledTogK3'),
    txtSeal: document.getElementById('txtTogSeal'),
    txtNext: document.getElementById('txtTogNext'),
    icon: document.getElementById('togIcon'),
    loadTitle: document.getElementById('togLoadTitle'),
    spec: document.getElementById('togSpec'),
    badge: document.getElementById('togBadge')
  };

  if (tEls.svg) {
    function drawLoadVisual(isOn) {
      if (tog.loadType === 'bulb') {
        return `
          <!-- Realistic Glowing 230V Bulb -->
          ${isOn ? `
            <circle cx="590" cy="136" r="54" fill="rgba(250, 204, 21, 0.16)"/>
            <circle cx="590" cy="136" r="38" fill="rgba(250, 204, 21, 0.28)"/>
            <g stroke="#fde047" stroke-width="2.4" stroke-linecap="round">
              <line x1="590" y1="84" x2="590" y2="94"/>
              <line x1="544" y1="104" x2="552" y2="111"/>
              <line x1="636" y1="104" x2="628" y2="111"/>
              <line x1="534" y1="136" x2="545" y2="136"/>
              <line x1="646" y1="136" x2="635" y2="136"/>
              <line x1="546" y1="168" x2="554" y2="161"/>
              <line x1="634" y1="168" x2="626" y2="161"/>
            </g>
          ` : ''}
          <!-- Glass Envelope -->
          <path d="M 564 134 C 564 114, 616 114, 616 134 C 616 149, 604 156, 603 168 L 577 168 C 576 156, 564 149, 564 134 Z"
                fill="${isOn ? '#fef08a' : '#0f172a'}"
                stroke="${isOn ? '#facc15' : '#475569'}" stroke-width="2.6"/>
          <!-- Filament -->
          <path d="M 583 166 L 583 142 L 587 135 L 590 142 L 593 135 L 597 142 L 597 166"
                fill="none" stroke="${isOn ? '#ea580c' : '#475569'}" stroke-width="2.2" stroke-linejoin="round"/>
          <!-- E27 Screw Base -->
          <rect x="577" y="168" width="26" height="14" rx="3" fill="#475569" stroke="#94a3b8" stroke-width="1.5"/>
          <line x1="578" y1="173" x2="602" y2="173" stroke="#1e293b" stroke-width="1.5"/>
          <line x1="578" y1="178" x2="602" y2="178" stroke="#1e293b" stroke-width="1.5"/>
          <path d="M 583 182 L 597 182 L 594 188 L 586 188 Z" fill="#94a3b8"/>
          <text x="590" y="210" class="svg-label-bold" fill="${isOn ? '#fde047' : '#94a3b8'}">${isOn ? 'BULB: GLOWING ON' : 'BULB: OFF'}</text>
        `;
      }
      if (tog.loadType === 'fan') {
        return `
          <!-- Animated 230V Exhaust Fan -->
          <circle cx="590" cy="142" r="42" fill="#0b1220" stroke="${isOn ? '#38bdf8' : '#475569'}" stroke-width="3"/>
          <g transform="rotate(${tog.fanAngle} 590 142)">
            <ellipse cx="590" cy="116" rx="8" ry="20" fill="${isOn ? '#38bdf8' : '#334155'}"/>
            <ellipse cx="590" cy="168" rx="8" ry="20" fill="${isOn ? '#38bdf8' : '#334155'}"/>
            <ellipse cx="564" cy="142" rx="20" ry="8" fill="${isOn ? '#0ea5e9' : '#334155'}"/>
            <ellipse cx="616" cy="142" rx="20" ry="8" fill="${isOn ? '#0ea5e9' : '#334155'}"/>
            <circle cx="590" cy="142" r="9" fill="#0f172a" stroke="${isOn ? '#7dd3fc' : '#64748b'}" stroke-width="2"/>
          </g>
          <text x="590" y="210" class="svg-label-bold" fill="${isOn ? '#38bdf8' : '#94a3b8'}">${isOn ? 'FAN: SPINNING' : 'FAN: STOPPED'}</text>
        `;
      }
      return `
        <!-- Animated 3-Phase Motor Load -->
        <circle cx="590" cy="142" r="40" fill="#0b1220" stroke="${isOn ? '#10b981' : '#475569'}" stroke-width="3"/>
        <circle cx="590" cy="142" r="30" fill="none" stroke="${isOn ? '#34d399' : '#334155'}" stroke-width="2" stroke-dasharray="10 6" transform="rotate(${tog.fanAngle} 590 142)"/>
        <text x="590" y="147" class="svg-label-bold" fill="${isOn ? '#34d399' : '#94a3b8'}" style="font-size:15px;">M3~</text>
        <text x="590" y="210" class="svg-label-bold" fill="${isOn ? '#34d399' : '#94a3b8'}">${isOn ? 'MOTOR: RUNNING' : 'MOTOR: STOPPED'}</text>
      `;
    }

    function renderToggle() {
      const k3On = tog.k3;
      const k1On = tog.k1;
      const k2On = tog.k2;
      const pbLive = tog.pbPr;

      tEls.svg.innerHTML = `
        <svg viewBox="0 0 680 265" xmlns="http://www.w3.org/2000/svg">
          <!-- Control Ladder Left Side (+24V to 0V) -->
          <text x="36" y="20" class="svg-label-bold" fill="#f59e0b">+24V</text>
          <text x="456" y="20" class="svg-label-bold" fill="#94a3b8">0V</text>
          ${wire('M 36 28 L 36 246', (k3On || pbLive) ? 'live' : 'standby')}
          ${wire('M 456 28 L 456 246', (k3On || k1On || k2On) ? 'live' : 'off')}

          <!-- NW1: PB1 (NO) -> K3-NC -> K1 (Set Pulse Relay) -->
          ${wire('M 36 62 L 106 62', pbLive ? 'live' : 'standby')}
          ${drawPB(106, 62, 'PB1', pbLive ? 'PRESSED' : 'NO', 'NO', pbLive, pbLive)}
          ${wire('M 132 62 L 246 62', pbLive ? 'live' : 'off')}
          <!-- K3-NC (Closed when Load is OFF) -->
          <g>
            <line x1="246" y1="50" x2="246" y2="74" stroke="${!k3On ? (k1On ? '#fbbf24' : '#94a3b8') : '#ef4444'}" stroke-width="3"/>
            <line x1="264" y1="50" x2="264" y2="74" stroke="${!k3On ? (k1On ? '#fbbf24' : '#94a3b8') : '#ef4444'}" stroke-width="3"/>
            ${!k3On ? `<line x1="244" y1="72" x2="266" y2="52" stroke="${k1On ? '#fbbf24' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
            <text x="255" y="42" class="svg-label-bold">K3-NC</text>
            <text x="255" y="87" class="svg-label">${!k3On ? 'READY' : 'OPEN'}</text>
          </g>
          ${wire('M 264 62 L 368 62', k1On ? 'standby' : 'off')}
          <circle cx="386" cy="62" r="17" fill="#111c32" stroke="${k1On ? '#fbbf24' : '#475569'}" stroke-width="2.5"/>
          <text x="386" y="66" class="svg-label-bold" fill="${k1On ? '#fbbf24' : '#94a3b8'}">K1</text>
          <text x="386" y="91" class="svg-label">SET</text>
          ${wire('M 403 62 L 456 62', k1On ? 'standby' : 'off')}

          <!-- NW2: PB1 (NO) -> K3-NO -> K2 (Reset Pulse Relay) -->
          ${wire('M 132 62 L 132 134 L 246 134', pbLive ? 'live' : 'off')}
          <!-- K3-NO (Closed when Load is ON) -->
          <g>
            <line x1="246" y1="122" x2="246" y2="146" stroke="${k3On ? '#34d399' : '#64748b'}" stroke-width="3"/>
            <line x1="264" y1="122" x2="264" y2="146" stroke="${k3On ? '#34d399' : '#64748b'}" stroke-width="3"/>
            ${k3On ? `<line x1="246" y1="134" x2="264" y2="134" stroke="#34d399" stroke-width="3"/>` : ''}
            <text x="255" y="114" class="svg-label-bold">K3-NO</text>
            <text x="255" y="159" class="svg-label">${k3On ? 'ARMED' : 'OPEN'}</text>
          </g>
          ${wire('M 264 134 L 368 134', k2On ? 'fault' : 'off')}
          <circle cx="386" cy="134" r="17" fill="#111c32" stroke="${k2On ? '#f87171' : '#475569'}" stroke-width="2.5"/>
          <text x="386" y="138" class="svg-label-bold" fill="${k2On ? '#f87171' : '#94a3b8'}">K2</text>
          <text x="386" y="163" class="svg-label">RESET</text>
          ${wire('M 403 134 L 456 134', k2On ? 'fault' : 'off')}

          <!-- NW3: K1-NO (parallel K3-NO Latch) -> K2-NC -> K3 Main Output Coil -->
          ${wire('M 36 202 L 116 202', k3On ? 'live' : 'standby')}
          <!-- K1-NO Trigger -->
          <g>
            <line x1="116" y1="190" x2="116" y2="214" stroke="${k1On ? '#fbbf24' : '#64748b'}" stroke-width="3"/>
            <line x1="134" y1="190" x2="134" y2="214" stroke="${k1On ? '#fbbf24' : '#64748b'}" stroke-width="3"/>
            ${k1On ? `<line x1="116" y1="202" x2="134" y2="202" stroke="#fbbf24" stroke-width="3"/>` : ''}
            <text x="125" y="182" class="svg-label-bold">K1-NO</text>
          </g>
          <!-- Parallel K3-NO Self-Holding Latch Branch -->
          ${wire('M 84 202 L 84 242 L 116 242', k3On ? 'live' : 'off')}
          <g>
            <line x1="116" y1="230" x2="116" y2="254" stroke="${k3On ? '#34d399' : '#64748b'}" stroke-width="3"/>
            <line x1="134" y1="230" x2="134" y2="254" stroke="${k3On ? '#34d399' : '#64748b'}" stroke-width="3"/>
            ${k3On ? `<line x1="116" y1="242" x2="134" y2="242" stroke="#34d399" stroke-width="3"/>` : ''}
            <text x="125" y="263" class="svg-label" fill="${k3On ? '#34d399' : '#94a3b8'}">K3 LATCH</text>
          </g>
          ${wire('M 134 242 L 170 242 L 170 202', k3On ? 'live' : 'off')}
          ${wire('M 134 202 L 246 202', k3On ? 'live' : 'off')}

          <!-- K2-NC Break Contact -->
          <g>
            <line x1="246" y1="190" x2="246" y2="214" stroke="${k2On ? '#ef4444' : (k3On ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
            <line x1="264" y1="190" x2="264" y2="214" stroke="${k2On ? '#ef4444' : (k3On ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
            ${!k2On ? `<line x1="244" y1="212" x2="266" y2="192" stroke="${k3On ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
            <text x="255" y="182" class="svg-label-bold">K2-NC</text>
            <text x="255" y="227" class="svg-label" fill="${k2On ? '#ef4444' : '#34d399'}">${k2On ? 'CUT!' : 'HOLD'}</text>
          </g>
          ${wire('M 264 202 L 368 202', k3On ? 'live' : 'off')}
          <circle cx="386" cy="202" r="18" fill="${k3On ? 'rgba(16,185,129,0.2)' : '#111c32'}" stroke="${k3On ? '#34d399' : '#475569'}" stroke-width="2.6"/>
          <text x="386" y="206" class="svg-label-bold" fill="${k3On ? '#34d399' : '#94a3b8'}">K3</text>
          <text x="386" y="232" class="svg-label">OUTPUT</text>
          ${wire('M 404 202 L 456 202', k3On ? 'live' : 'off')}

          <!-- Divider & 230V Output Load Chamber (Right Side) -->
          <rect x="494" y="14" width="176" height="238" rx="14" fill="#060d19" stroke="${k3On ? '#38bdf8' : '#1e293b'}" stroke-width="2"/>
          <text x="582" y="34" class="svg-label-bold" fill="#38bdf8">230V AC LOAD STAGE</text>
          <text x="582" y="48" class="svg-label">K3-NO Contact: ${k3On ? 'CLOSED' : 'OPEN'}</text>
          <!-- 230V Feed Wire into Load -->
          ${wire('M 518 62 L 560 62', 'standby')}
          <line x1="560" y1="62" x2="${k3On ? 590 : 582}" y2="${k3On ? 62 : 52}" stroke="${k3On ? '#34d399' : '#94a3b8'}" stroke-width="3" stroke-linecap="round"/>
          ${wire('M 590 62 L 590 88', k3On ? 'live' : 'off')}
          <text x="518" y="55" class="svg-label" fill="#fbbf24">230V</text>

          ${drawLoadVisual(k3On)}

          <text x="590" y="234" class="svg-label" fill="${k3On ? '#34d399' : '#64748b'}">${k3On ? 'LATCHED ON (PB1 RELEASED)' : '0V ISOLATED'}</text>
        </svg>
      `;

      const loadName = tog.loadType === 'bulb' ? '230V Bulb' : (tog.loadType === 'fan' ? '230V Exhaust Fan' : '3-Phase Motor');
      const loadEmoji = tog.loadType === 'bulb' ? '💡' : (tog.loadType === 'fan' ? '🌀' : '⚡');

      tEls.ledK1.className = `led ${k1On ? 'on-amber' : ''}`;
      tEls.ledK2.className = `led ${k2On ? 'on-red' : ''}`;
      tEls.ledK3.className = `led ${k3On ? 'on-green' : ''}`;
      tEls.txtSeal.textContent = k3On ? 'LATCHED (CLOSED)' : 'OPEN';
      tEls.txtSeal.style.color = k3On ? '#34d399' : '#94a3b8';
      tEls.txtNext.textContent = k3On ? 'UNLATCH OFF' : 'LATCH ON';
      tEls.txtNext.style.color = k3On ? '#f87171' : '#34d399';
      tEls.right.textContent = `LOAD: ${k3On ? 'ON' : 'OFF'} · PRESSES: ${tog.presses}`;

      tEls.btnBulb.classList.toggle('active', tog.loadType === 'bulb');
      tEls.btnFan.classList.toggle('active', tog.loadType === 'fan');
      tEls.btnMotor.classList.toggle('active', tog.loadType === 'motor');

      tEls.loadTitle.textContent = `${loadName} Load`;
      tEls.icon.textContent = loadEmoji;
      tEls.icon.className = `motor-rotor ${k3On ? (tog.loadType === 'bulb' ? 'running' : 'running spin-cw') : ''}`;
      tEls.spec.textContent = k3On ? `STATUS: LATCHED ON · 230V LIVE · K3-NO CLOSED` : `STATUS: OFF · 0V · K3-NO OPEN`;
      tEls.badge.className = `motor-badge ${k3On ? 'run' : ''}`;
      tEls.badge.textContent = k3On ? 'ON' : 'OFF';

      if (k3On) {
        tEls.banner.className = 'status-banner running';
        tEls.text.textContent = `LOAD LATCHED ON — ${loadName} stays ON even after releasing PB1! Press PB1 again to turn OFF.`;
        tEls.state.className = 'canvas-state is-live';
        tEls.state.textContent = `OUTPUT K3: LATCHED ON · ${loadName.toUpperCase()}: RUNNING`;
        tEls.flow.className = 'flow-terminal';
        tEls.flow.textContent = `1-PB LATCH ACTIVE: K3-NO self-holding contact keeps ${loadName} energized. Next PB1 press triggers K2 Reset.`;
      } else {
        tEls.banner.className = 'status-banner standby';
        tEls.text.textContent = `LOAD OFF — Press PB1 once to latch ${loadName} ON, press the same PB1 again to turn OFF.`;
        tEls.state.className = 'canvas-state';
        tEls.state.textContent = `OUTPUT K3: UNLATCHED · ${loadName.toUpperCase()}: OFF`;
        tEls.flow.className = 'flow-terminal standby';
        tEls.flow.textContent = `STANDBY: K3-NC is closed & ready. Next PB1 press will fire K1 Set Pulse -> Latch K3 ON.`;
      }
    }

    // Smooth animation for Fan/Motor rotation when K3 is ON
    setInterval(() => {
      if (tog.k3 && (tog.loadType === 'fan' || tog.loadType === 'motor')) {
        tog.fanAngle = (tog.fanAngle + 28) % 360;
        renderToggle();
      }
    }, 85);

    tEls.btnPb.addEventListener('click', () => {
      if (tog.pbPr) return;
      tog.pbPr = true;
      tog.presses++;
      tEls.btnPb.classList.add('is-pressed');

      if (!tog.k3) {
        // 1st Press: K1 Set Pulse -> Latches K3 ON!
        tog.k1 = true;
        tog.k3 = true;
      } else {
        // 2nd Press: K2 Reset Pulse -> K2-NC breaks K3 Latch -> OFF!
        tog.k2 = true;
        tog.k3 = false;
      }
      renderToggle();

      // Release momentary push button after 360ms — K3 stays latched if ON!
      setTimeout(() => {
        tog.pbPr = false;
        tog.k1 = false;
        tog.k2 = false;
        tEls.btnPb.classList.remove('is-pressed');
        renderToggle();
      }, 360);
    });

    tEls.btnBulb.addEventListener('click', () => { tog.loadType = 'bulb'; renderToggle(); });
    tEls.btnFan.addEventListener('click', () => { tog.loadType = 'fan'; renderToggle(); });
    tEls.btnMotor.addEventListener('click', () => { tog.loadType = 'motor'; renderToggle(); });
    tEls.btnReset.addEventListener('click', () => { tog.k1 = false; tog.k2 = false; tog.k3 = false; tog.pbPr = false; tog.presses = 0; renderToggle(); });
    renderToggle();
  }
})();
