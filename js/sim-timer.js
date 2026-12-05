// ============================================================================
// MODULE 4: TIMER CONTROL
// Slide 1: 14-Pin Industrial Timer Base (H3Y-4 / MY4) Interactive Pinout
// Slide 2: Timer + Relay + Start/Stop PB Control Simulation
// Slide 3: Single-Line Traffic Light Control (T1 Red -> T2 Green -> T3 Yellow)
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
  // SLIDE 1: 14-PIN INDUSTRIAL TIMER BASE (H3Y-4 / 4PDT)
  // ==========================================================================
  const tb = { powered: false, preset: 4, elapsed: 0, timedOut: false };
  const bEls = {
    svg: document.getElementById('tmBaseSvg'),
    banner: document.getElementById('tmBaseBanner'),
    text: document.getElementById('tmBaseText'),
    right: document.getElementById('tmBaseRight'),
    state: document.getElementById('tmBaseCanvasState'),
    flow: document.getElementById('tmBaseFlow'),
    btnOn: document.getElementById('btnTmBasePower'),
    btnOff: document.getElementById('btnTmBaseOff'),
    btnReset: document.getElementById('tmBaseReset'),
    slider: document.getElementById('tmBaseSlider'),
    val: document.getElementById('tmBasePresetVal')
  };

  function renderTimerBase() {
    const sw = tb.timedOut; // true -> poles switched to NO (5,6,7,8)
    const pct = Math.min(100, (tb.elapsed / tb.preset) * 100);

    // Draw 4 Pole columns inside 14-Pin Socket
    let polesSvg = '';
    const cols = [150, 265, 380, 495];
    cols.forEach((cx, i) => {
      const ncPin = i + 1;
      const noPin = i + 5;
      const comPin = i + 9;
      const armTargetX = sw ? cx + 24 : cx - 24;
      const armColor = sw ? '#34d399' : '#f59e0b';

      polesSvg += `
        <g>
          <!-- NC Pin (Top Left) -->
          <rect x="${cx - 38}" y="38" width="28" height="22" rx="5" fill="#1e293b" stroke="${!sw ? '#f59e0b' : '#475569'}" stroke-width="2"/>
          <text x="${cx - 24}" y="53" class="svg-label-bold" fill="${!sw ? '#fbbf24' : '#94a3b8'}">${ncPin}</text>
          <text x="${cx - 24}" y="31" class="svg-label">NC</text>

          <!-- NO Pin (Top Right) -->
          <rect x="${cx + 10}" y="38" width="28" height="22" rx="5" fill="#1e293b" stroke="${sw ? '#10b981' : '#475569'}" stroke-width="2"/>
          <text x="${cx + 24}" y="53" class="svg-label-bold" fill="${sw ? '#34d399' : '#94a3b8'}">${noPin}</text>
          <text x="${cx + 24}" y="31" class="svg-label">NO</text>

          <!-- Switching Arm from COM to NC or NO -->
          <line x1="${cx}" y1="130" x2="${armTargetX}" y2="63" stroke="${armColor}" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="${cx}" cy="130" r="4" fill="${armColor}"/>

          <!-- COM Pin (Middle) -->
          <rect x="${cx - 16}" y="138" width="32" height="22" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
          <text x="${cx}" y="153" class="svg-label-bold" fill="#38bdf8">${comPin}</text>
          <text x="${cx}" y="174" class="svg-label">COM</text>
        </g>
      `;
    });

    bEls.svg.innerHTML = `
      <svg viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg">
        <!-- Socket Outline -->
        <rect x="85" y="14" width="475" height="224" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
        ${polesSvg}

        <!-- Bottom Coil Pins 13 (-) and 14 (+) -->
        <rect x="140" y="196" width="44" height="26" rx="6" fill="#1e293b" stroke="${tb.powered ? '#38bdf8' : '#475569'}" stroke-width="2"/>
        <text x="162" y="213" class="svg-label-bold" fill="#38bdf8">13 (-)</text>

        <rect x="460" y="196" width="44" height="26" rx="6" fill="#1e293b" stroke="${tb.powered ? '#ef4444' : '#475569'}" stroke-width="2"/>
        <text x="482" y="213" class="svg-label-bold" fill="#f87171">14 (+)</text>

        <!-- Internal Timer Coil & Progress Bar -->
        ${wire('M 184 209 L 250 209', tb.powered ? (sw ? 'live' : 'standby') : 'off')}
        ${wire('M 394 209 L 460 209', tb.powered ? (sw ? 'live' : 'standby') : 'off')}

        <rect x="250" y="188" width="144" height="42" rx="8" fill="#111c32" stroke="${tb.powered ? (sw ? '#10b981' : '#f59e0b') : '#475569'}" stroke-width="2"/>
        <text x="322" y="205" class="svg-label-bold" fill="${sw ? '#34d399' : '#fbbf24'}">TIMER COIL (${tb.elapsed.toFixed(1)}s/${tb.preset}s)</text>
        <rect x="266" y="214" width="112" height="6" rx="3" fill="#1e293b"/>
        <rect x="266" y="214" width="${(1.12 * pct).toFixed(1)}" height="6" rx="3" fill="${sw ? '#10b981' : '#f59e0b'}"/>

        <!-- Right Side Status Badge -->
        <text x="615" y="110" class="svg-label-bold" fill="#e2e8f0">14-PIN</text>
        <text x="615" y="126" class="svg-label" fill="#38bdf8">H3Y-4</text>
        <text x="615" y="144" class="svg-label" fill="${sw ? '#34d399' : '#f59e0b'}">${sw ? 'NO ACTIVE' : 'NC ACTIVE'}</text>
      </svg>
    `;

    bEls.val.textContent = `${tb.preset} s`;
    if (tb.timedOut) {
      bEls.banner.className = 'status-banner running';
      bEls.text.textContent = 'TIME UP! All 4 poles switched from NC (1-4) to NO (5-8): 9-5, 10-6, 11-7, 12-8 CLOSED!';
      bEls.right.textContent = 'COIL 13-14: TIMED OUT';
      bEls.state.className = 'canvas-state is-live';
      bEls.state.textContent = 'CONTACTS: NO CLOSED (9-5, 10-6, 11-7, 12-8)';
      bEls.flow.className = 'flow-terminal';
      bEls.flow.textContent = '14-PIN BASE SWITCHED: Coil (13-14) reached preset -> All 4 COM arms snapped to NO pins (5, 6, 7, 8).';
    } else if (tb.powered) {
      bEls.banner.className = 'status-banner standby';
      bEls.textContent = `COIL ENERGIZED (13-14) — Timing ${tb.elapsed.toFixed(1)}s / ${tb.preset}s (NC pins 1-4 remain closed until Time Up)...`;
      bEls.right.textContent = `TIMING: ${tb.elapsed.toFixed(1)}s`;
      bEls.state.className = 'canvas-state';
      bEls.state.textContent = 'TIMING... NC CLOSED (9-1, 10-2, 11-3, 12-4)';
      bEls.flow.className = 'flow-terminal standby';
      bEls.flow.textContent = `ON-DELAY COUNTING: Pin 13(-) & Pin 14(+) powered -> Waiting ${tb.preset}s before switching to NO pins.`;
    } else {
      bEls.banner.className = 'status-banner standby';
      bEls.textContent = '14-PIN BASE READY — Press Energize Coil (13–14) to watch all 4 poles switch from NC (1-4) to NO (5-8)!';
      bEls.right.textContent = 'COIL 13-14: OFF';
      bEls.state.className = 'canvas-state';
      bEls.state.textContent = 'CONTACTS: NC CLOSED (9-1, 10-2, 11-3, 12-4)';
      bEls.flow.className = 'flow-terminal standby';
      bEls.flow.textContent = 'PINOUT: Coil = 13 & 14 | COM = 9,10,11,12 | NC = 1,2,3,4 | NO = 5,6,7,8.';
    }
  }

  setInterval(() => {
    if (tb.powered && !tb.timedOut) {
      tb.elapsed += 0.1;
      if (tb.elapsed >= tb.preset) { tb.elapsed = tb.preset; tb.timedOut = true; }
      renderTimerBase();
    }
  }, 100);

  bEls.btnOn.addEventListener('click', () => { tb.powered = true; tb.elapsed = 0; tb.timedOut = false; renderTimerBase(); });
  bEls.btnOff.addEventListener('click', () => { tb.powered = false; tb.elapsed = 0; tb.timedOut = false; renderTimerBase(); });
  bEls.btnReset.addEventListener('click', () => { tb.powered = false; tb.elapsed = 0; tb.timedOut = false; tb.preset = 4; bEls.slider.value = 4; renderTimerBase(); });
  bEls.slider.addEventListener('input', (e) => { tb.preset = Number(e.target.value); if (tb.elapsed > tb.preset) tb.elapsed = 0; renderTimerBase(); });
  renderTimerBase();

  // ==========================================================================
  // SLIDE 2: TIMER + RELAY + START/STOP PB SIMULATION
  // ==========================================================================
  const tr = { latched: false, elapsed: 0, preset: 5, loadOn: false, startPr: false, stopPr: false };
  const rEls = {
    svg: document.getElementById('tmRelSvg'),
    banner: document.getElementById('tmRelBanner'),
    text: document.getElementById('tmRelText'),
    right: document.getElementById('tmRelRight'),
    state: document.getElementById('tmRelCanvasState'),
    flow: document.getElementById('tmRelFlow'),
    btnStart: document.getElementById('btnTmRelStart'),
    btnStop: document.getElementById('btnTmRelStop'),
    btnReset: document.getElementById('tmRelReset'),
    slider: document.getElementById('tmRelSlider'),
    val: document.getElementById('tmRelPresetVal'),
    icon: document.getElementById('tmRelIcon'),
    spec: document.getElementById('tmRelSpec'),
    badge: document.getElementById('tmRelBadge')
  };

  function renderTimerRelay() {
    const r1 = tr.latched && !tr.stopPr;
    const ld = r1 && tr.loadOn;
    const pct = Math.min(100, (tr.elapsed / tr.preset) * 100);

    rEls.svg.innerHTML = `
      <svg viewBox="0 0 680 255" xmlns="http://www.w3.org/2000/svg">
        <text x="44" y="22" class="svg-label-bold" fill="#f59e0b">+24V</text>
        <text x="636" y="22" class="svg-label-bold" fill="#94a3b8">0V</text>
        ${wire('M 44 30 L 44 238', r1 ? 'live' : 'standby')}
        ${wire('M 636 30 L 636 238', r1 ? 'live' : 'off')}

        <!-- NW1: Stop PB -> Start PB || R1 Latch -> R1 Coil -->
        ${wire('M 44 68 L 105 68', r1 ? 'live' : 'standby')}
        ${drawPB(105, 68, 'Stop PB', 'NC', 'NC', tr.stopPr, r1)}
        ${wire('M 131 68 L 250 68', tr.stopPr ? 'off' : (r1 ? 'live' : 'standby'))}
        ${drawPB(250, 68, 'Start PB', r1 ? 'LATCHED' : 'NO', 'NO', tr.startPr || r1, r1)}
        ${wire('M 276 68 L 535 68', r1 ? 'live' : 'off')}
        <circle cx="552" cy="68" r="17" fill="#111c32" stroke="${r1 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="72" class="svg-label-bold" fill="${r1 ? '#34d399' : '#94a3b8'}">R1</text>
        ${wire('M 569 68 L 636 68', r1 ? 'live' : 'off')}

        <!-- NW2: R1-NO -> TON Timer T1 -->
        ${wire('M 44 148 L 185 148', r1 ? 'live' : 'standby')}
        <line x1="185" y1="135" x2="185" y2="161" stroke="${r1 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="203" y1="135" x2="203" y2="161" stroke="${r1 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${r1 ? `<line x1="185" y1="148" x2="203" y2="148" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="194" y="126" class="svg-label-bold">R1-NO</text>
        ${wire('M 203 148 L 350 148', r1 ? (ld ? 'live' : 'standby') : 'off')}
        <rect x="350" y="124" width="175" height="48" rx="9" fill="#111c32" stroke="${r1 ? (ld ? '#10b981' : '#f59e0b') : '#334155'}" stroke-width="2"/>
        <text x="437" y="142" class="svg-label-bold" fill="${ld ? '#34d399' : '#fbbf24'}">TON T1 (${tr.elapsed.toFixed(1)}s / ${tr.preset}s)</text>
        <rect x="366" y="152" width="142" height="6" rx="3" fill="#1e293b"/>
        <rect x="366" y="152" width="${(1.42 * pct).toFixed(1)}" height="6" rx="3" fill="${ld ? '#10b981' : '#f59e0b'}"/>
        ${wire('M 525 148 L 636 148', r1 ? (ld ? 'live' : 'standby') : 'off')}

        <!-- NW3: T1-NO -> Delayed Output Load -->
        ${wire('M 44 222 L 265 222', ld ? 'live' : 'standby')}
        <line x1="265" y1="209" x2="265" y2="235" stroke="${ld ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="283" y1="209" x2="283" y2="235" stroke="${ld ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${ld ? `<line x1="265" y1="222" x2="283" y2="222" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="274" y="200" class="svg-label-bold">T1-NO</text>
        ${wire('M 283 222 L 535 222', ld ? 'live' : 'off')}
        <circle cx="552" cy="222" r="17" fill="${ld ? '#10b981' : '#111c32'}" stroke="${ld ? '#6ee7b7' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="226" class="svg-label-bold" fill="${ld ? '#0f172a' : '#94a3b8'}">LD</text>
        ${wire('M 569 222 L 636 222', ld ? 'live' : 'off')}
      </svg>
    `;

    rEls.val.textContent = `${tr.preset} s`;
    rEls.right.textContent = `T1: ${tr.elapsed.toFixed(1)}s / ${tr.preset}.0s`;
    rEls.icon.className = `motor-rotor ${ld ? 'running spin-cw' : ''}`;
    rEls.badge.className = `motor-badge ${ld ? 'run' : ''}`;
    rEls.badge.textContent = ld ? 'ON' : (r1 ? 'WAIT' : 'OFF');

    if (ld) {
      rEls.banner.className = 'status-banner running';
      rEls.text.textContent = `DELAY COMPLETE — T1-NO closed and energized Output Load! Press Stop PB anytime to shut down.`;
      rEls.state.className = 'canvas-state is-live';
      rEls.state.textContent = 'R1: LATCHED · T1: DONE · LOAD: RUNNING';
      rEls.flow.className = 'flow-terminal';
      rEls.flow.textContent = 'LIVE FLOW: Start PB latched R1 -> R1 powered T1 -> After delay, T1-NO energized Load!';
      rEls.spec.textContent = 'RUNNING · Delayed Load Energized';
    } else if (r1) {
      rEls.banner.className = 'status-banner standby';
      rEls.text.textContent = `RELAY R1 LATCHED — Timer T1 counting (${tr.elapsed.toFixed(1)}s / ${tr.preset}s) before starting Load...`;
      rEls.state.className = 'canvas-state';
      rEls.state.textContent = `R1: LATCHED · T1 TIMING (${tr.elapsed.toFixed(1)}s)`;
      rEls.flow.className = 'flow-terminal standby';
      rEls.flow.textContent = `TIMING: R1-NO closed -> Timer T1 counting up to ${tr.preset}s -> T1-NO still open.`;
      rEls.spec.textContent = `TIMING · Starts in ${(tr.preset - tr.elapsed).toFixed(1)}s`;
    } else {
      rEls.banner.className = 'status-banner standby';
      rEls.text.textContent = 'STANDBY — Press Start PB to latch Relay R1 and start On-Delay Timer T1.';
      rEls.state.className = 'canvas-state';
      rEls.state.textContent = 'R1: OFF · LOAD: OFF';
      rEls.flow.className = 'flow-terminal standby';
      rEls.flow.textContent = 'READY: Press Start PB (NO) to latch R1 and start the timer sequence.';
      rEls.spec.textContent = 'STOPPED · Waiting for Start PB';
    }
  }

  setInterval(() => {
    if (tr.latched && !tr.loadOn) {
      tr.elapsed += 0.1;
      if (tr.elapsed >= tr.preset) { tr.elapsed = tr.preset; tr.loadOn = true; }
      renderTimerRelay();
    }
  }, 100);

  rEls.btnStart.addEventListener('click', () => {
    tr.startPr = true; tr.latched = true;
    rEls.btnStart.classList.add('is-pressed');
    renderTimerRelay();
    setTimeout(() => { tr.startPr = false; rEls.btnStart.classList.remove('is-pressed'); renderTimerRelay(); }, 340);
  });
  rEls.btnStop.addEventListener('click', () => {
    tr.stopPr = true; tr.latched = false; tr.elapsed = 0; tr.loadOn = false;
    rEls.btnStop.classList.add('is-pressed');
    renderTimerRelay();
    setTimeout(() => { tr.stopPr = false; rEls.btnStop.classList.remove('is-pressed'); renderTimerRelay(); }, 340);
  });
  rEls.btnReset.addEventListener('click', () => { tr.latched = false; tr.elapsed = 0; tr.loadOn = false; renderTimerRelay(); });
  rEls.slider.addEventListener('input', (e) => { tr.preset = Number(e.target.value); if (tr.elapsed > tr.preset) tr.elapsed = 0; renderTimerRelay(); });
  renderTimerRelay();

  // ==========================================================================
  // SLIDE 3: SINGLE-LINE TRAFFIC LIGHT CONTROL (T1 RED -> T2 GREEN -> T3 YELLOW)
  // ==========================================================================
  const tl = { running: false, nightMode: false, blinkOn: true, phase: 'RED', elapsed: 0, mainDur: 5, yellowDur: 2 };
  const tEls = {
    svg: document.getElementById('tlSvgContainer'),
    banner: document.getElementById('tlStatusBanner'),
    statusText: document.getElementById('tlStatusText'),
    statusRight: document.getElementById('tlStatusRight'),
    canvasState: document.getElementById('tlCanvasState'),
    flowBox: document.getElementById('tlFlowBox'),
    btnStart: document.getElementById('btnTlStart'),
    btnStop: document.getElementById('btnTlStop'),
    btnNight: document.getElementById('btnTlNight'),
    btnReset: document.getElementById('tlResetBtn'),
    slider: document.getElementById('tlDurSlider'),
    durVal: document.getElementById('tlDurVal'),
    sigIcon: document.getElementById('tlSignalIcon'),
    sigSpec: document.getElementById('tlSignalSpec'),
    sigBadge: document.getElementById('tlSignalBadge')
  };

  function renderTraffic() {
    const isRed = tl.running && !tl.nightMode && tl.phase === 'RED';
    const isGreen = tl.running && !tl.nightMode && tl.phase === 'GREEN';
    const isYellow = tl.running && ((tl.nightMode && tl.blinkOn) || (!tl.nightMode && tl.phase === 'YELLOW'));
    const curDur = tl.phase === 'YELLOW' ? tl.yellowDur : tl.mainDur;
    const left = Math.max(0, curDur - tl.elapsed).toFixed(1);
    const t1Pct = isRed ? Math.min(100, (tl.elapsed / tl.mainDur) * 100) : (isGreen || isYellow ? 100 : 0);
    const t2Pct = isGreen ? Math.min(100, (tl.elapsed / tl.mainDur) * 100) : (isYellow ? 100 : 0);
    const t3Pct = (!tl.nightMode && isYellow) ? Math.min(100, (tl.elapsed / tl.yellowDur) * 100) : 0;

    tEls.svg.innerHTML = `
      <svg viewBox="0 0 680 245" xmlns="http://www.w3.org/2000/svg">
        <text x="36" y="22" class="svg-label-bold" fill="#f59e0b">+24V</text>
        <text x="455" y="22" class="svg-label-bold" fill="#94a3b8">0V</text>
        ${wire('M 36 30 L 36 228', tl.running ? 'live' : 'standby')}
        ${wire('M 455 30 L 455 228', tl.running ? 'live' : 'off')}

        <!-- Rung 1: T1 RED -->
        ${wire('M 36 58 L 140 58', isRed ? 'live' : (tl.running ? 'standby' : 'off'))}
        <rect x="140" y="36" width="160" height="44" rx="8" fill="#111c32" stroke="${isRed ? '#ef4444' : '#334155'}" stroke-width="2"/>
        <text x="220" y="53" class="svg-label-bold" fill="${isRed ? '#f87171' : '#94a3b8'}">TON T1 (RED: ${tl.mainDur}s)</text>
        <rect x="155" y="63" width="130" height="6" rx="3" fill="#1e293b"/>
        <rect x="155" y="63" width="${(1.3 * t1Pct).toFixed(1)}" height="6" rx="3" fill="#ef4444"/>
        ${wire('M 300 58 L 372 58', isRed ? 'live' : 'off')}
        <circle cx="390" cy="58" r="16" fill="#111c32" stroke="${isRed ? '#ef4444' : '#475569'}" stroke-width="2.5"/>
        <text x="390" y="62" class="svg-label-bold" fill="${isRed ? '#f87171' : '#94a3b8'}">R1</text>
        ${wire('M 406 58 L 455 58', isRed ? 'live' : 'off')}

        <!-- Rung 2: T2 GREEN -->
        ${wire('M 36 130 L 140 130', isGreen ? 'live' : (tl.running ? 'standby' : 'off'))}
        <rect x="140" y="108" width="160" height="44" rx="8" fill="#111c32" stroke="${isGreen ? '#10b981' : '#334155'}" stroke-width="2"/>
        <text x="220" y="125" class="svg-label-bold" fill="${isGreen ? '#34d399' : '#94a3b8'}">TON T2 (GRN: ${tl.mainDur}s)</text>
        <rect x="155" y="135" width="130" height="6" rx="3" fill="#1e293b"/>
        <rect x="155" y="135" width="${(1.3 * t2Pct).toFixed(1)}" height="6" rx="3" fill="#10b981"/>
        ${wire('M 300 130 L 372 130', isGreen ? 'live' : 'off')}
        <circle cx="390" cy="130" r="16" fill="#111c32" stroke="${isGreen ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="390" y="134" class="svg-label-bold" fill="${isGreen ? '#34d399' : '#94a3b8'}">G1</text>
        ${wire('M 406 130 L 455 130', isGreen ? 'live' : 'off')}

        <!-- Rung 3: T3 YELLOW -->
        ${wire('M 36 202 L 140 202', isYellow ? 'live' : (tl.running ? 'standby' : 'off'))}
        <rect x="140" y="180" width="160" height="44" rx="8" fill="#111c32" stroke="${isYellow ? '#f59e0b' : '#334155'}" stroke-width="2"/>
        <text x="220" y="197" class="svg-label-bold" fill="${isYellow ? '#fbbf24' : '#94a3b8'}">TON T3 (YEL: ${tl.yellowDur}s)</text>
        <rect x="155" y="207" width="130" height="6" rx="3" fill="#1e293b"/>
        <rect x="155" y="207" width="${(1.3 * t3Pct).toFixed(1)}" height="6" rx="3" fill="#f59e0b"/>
        ${wire('M 300 202 L 372 202', isYellow ? 'live' : 'off')}
        <circle cx="390" cy="202" r="16" fill="#111c32" stroke="${isYellow ? '#fbbf24' : '#475569'}" stroke-width="2.5"/>
        <text x="390" y="206" class="svg-label-bold" fill="${isYellow ? '#fbbf24' : '#94a3b8'}">Y1</text>
        ${wire('M 406 202 L 455 202', isYellow ? 'live' : 'off')}

        <!-- Single-Line Glowing Traffic Signal Pole -->
        <rect x="528" y="20" width="84" height="194" rx="18" fill="#060b14" stroke="#475569" stroke-width="2.5"/>
        <rect x="562" y="214" width="16" height="26" fill="#334155"/>
        ${isRed ? `<circle cx="570" cy="58" r="30" fill="rgba(239,68,68,0.35)"/>` : ''}
        <circle cx="570" cy="58" r="21" fill="${isRed ? '#ef4444' : '#2a1215'}" stroke="${isRed ? '#fca5a5' : '#475569'}" stroke-width="2"/>
        ${isRed ? `<text x="570" y="63" class="svg-label-bold" fill="#ffffff" style="font-size:12px">${Math.ceil(curDur - tl.elapsed)}</text>` : ''}

        ${isYellow ? `<circle cx="570" cy="118" r="30" fill="rgba(245,158,11,0.38)"/>` : ''}
        <circle cx="570" cy="118" r="21" fill="${isYellow ? '#f59e0b' : '#2a200d'}" stroke="${isYellow ? '#fde68a' : '#475569'}" stroke-width="2"/>
        ${!tl.nightMode && isYellow ? `<text x="570" y="123" class="svg-label-bold" fill="#0f172a" style="font-size:12px">${Math.ceil(curDur - tl.elapsed)}</text>` : ''}

        ${isGreen ? `<circle cx="570" cy="178" r="30" fill="rgba(16,185,129,0.35)"/>` : ''}
        <circle cx="570" cy="178" r="21" fill="${isGreen ? '#10b981' : '#0b261d'}" stroke="${isGreen ? '#6ee7b7' : '#475569'}" stroke-width="2"/>
        ${isGreen ? `<text x="570" y="183" class="svg-label-bold" fill="#0f172a" style="font-size:12px">${Math.ceil(curDur - tl.elapsed)}</text>` : ''}
      </svg>
    `;

    tEls.durVal.textContent = `${tl.mainDur} s`;
    tEls.btnNight.textContent = `🌙 Night Blink Mode (Yellow): ${tl.nightMode ? 'ON' : 'OFF'}`;
    tEls.btnNight.className = `ctrl-btn btn-amber ${tl.nightMode ? 'active' : ''}`;

    if (!tl.running) {
      tEls.banner.className = 'status-banner standby';
      tEls.statusText.textContent = 'SINGLE-LINE TRAFFIC CONTROLLER STANDBY — Press Start Auto Cycle.';
      tEls.statusRight.textContent = 'STATE: OFF';
      tEls.canvasState.className = 'canvas-state';
      tEls.canvasState.textContent = 'SIGNAL: STANDBY';
      tEls.flowBox.className = 'flow-terminal standby';
      tEls.flowBox.textContent = 'SINGLE-LINE LOOP: T1 (Red) -> T2 (Green) -> T3 (Yellow) -> Auto-Loop Reset.';
      tEls.sigIcon.className = 'motor-rotor'; tEls.sigIcon.textContent = 'OFF';
      tEls.sigSpec.textContent = 'SYSTEM STOPPED'; tEls.sigBadge.className = 'motor-badge'; tEls.sigBadge.textContent = 'OFF';
    } else if (tl.nightMode) {
      tEls.banner.className = 'status-banner standby';
      tEls.statusText.textContent = 'NIGHT CAUTION MODE — Yellow Flasher Relay pulsing every 0.6s.';
      tEls.statusRight.textContent = 'MODE: CAUTION';
      tEls.canvasState.className = 'canvas-state'; tEls.canvasState.textContent = 'SIGNAL: YELLOW FLASHING';
      tEls.flowBox.className = 'flow-terminal standby'; tEls.flowBox.textContent = 'NIGHT MODE: R1 & G1 OFF | Yellow Y1 flashing.';
      tEls.sigIcon.className = 'motor-rotor running'; tEls.sigIcon.textContent = 'YEL';
      tEls.sigSpec.textContent = 'CAUTION BLINK · 0.6s Pulse'; tEls.sigBadge.className = 'motor-badge run'; tEls.sigBadge.textContent = 'BLINK';
    } else {
      const stateClass = isRed ? 'fault' : (isGreen ? 'running' : 'standby');
      tEls.banner.className = `status-banner ${stateClass}`;
      tEls.statusText.textContent = isRed
        ? `STOP (RED) — Timer T1 active (${left}s remaining before GREEN).`
        : (isGreen ? `GO (GREEN) — Timer T2 active (${left}s remaining before YELLOW).` : `CAUTION (YELLOW) — Timer T3 active (${left}s remaining before RED).`);
      tEls.statusRight.textContent = `${tl.phase} · ${left}s`;
      tEls.canvasState.className = `canvas-state ${isGreen ? 'is-live' : (isRed ? 'is-fault' : '')}`;
      tEls.canvasState.textContent = `ACTIVE SIGNAL: ${tl.phase} (${left}s)`;
      tEls.flowBox.className = `flow-terminal ${isRed ? 'fault' : (isGreen ? '' : 'standby')}`;
      tEls.flowBox.textContent = `LIVE SINGLE-LINE LOOP: ${tl.phase} Energized | ET: ${tl.elapsed.toFixed(1)}s / PT: ${curDur}s`;
      tEls.sigIcon.className = `motor-rotor ${isRed ? 'fault' : 'running'}`; tEls.sigIcon.textContent = tl.phase.slice(0, 3);
      tEls.sigSpec.textContent = `${tl.phase} ACTIVE · ${left}s remaining`;
      tEls.sigBadge.className = `motor-badge ${isRed ? 'fault' : 'run'}`; tEls.sigBadge.textContent = tl.phase;
    }
  }

  let blinkCounter = 0;
  setInterval(() => {
    if (!tl.running) return;
    if (tl.nightMode) {
      blinkCounter += 1;
      if (blinkCounter >= 6) { blinkCounter = 0; tl.blinkOn = !tl.blinkOn; renderTraffic(); }
      return;
    }
    tl.elapsed += 0.1;
    const limit = tl.phase === 'YELLOW' ? tl.yellowDur : tl.mainDur;
    if (tl.elapsed >= limit) {
      tl.elapsed = 0;
      tl.phase = tl.phase === 'RED' ? 'GREEN' : (tl.phase === 'GREEN' ? 'YELLOW' : 'RED');
    }
    renderTraffic();
  }, 100);

  tEls.btnStart.addEventListener('click', () => { tl.running = true; tEls.btnStart.classList.add('is-pressed'); renderTraffic(); setTimeout(() => tEls.btnStart.classList.remove('is-pressed'), 250); });
  tEls.btnStop.addEventListener('click', () => { tl.running = false; tl.elapsed = 0; tl.phase = 'RED'; tEls.btnStop.classList.add('is-pressed'); renderTraffic(); setTimeout(() => tEls.btnStop.classList.remove('is-pressed'), 250); });
  tEls.btnNight.addEventListener('click', () => { tl.nightMode = !tl.nightMode; if (tl.nightMode) tl.running = true; renderTraffic(); });
  tEls.slider.addEventListener('input', (e) => { tl.mainDur = Number(e.target.value); if (tl.elapsed > tl.mainDur) tl.elapsed = 0; renderTraffic(); });
  tEls.btnReset.addEventListener('click', () => { tl.running = false; tl.nightMode = false; tl.phase = 'RED'; tl.elapsed = 0; tl.mainDur = 5; tEls.slider.value = 5; renderTraffic(); });
  renderTraffic();
})();

