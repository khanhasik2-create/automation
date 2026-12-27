// ============================================================================
// MODULE 2: MOTOR CONTROLLING — ALL 3 FULL POWER + CONTROL LADDER SIMULATORS
// Slide 1: DOL Starter (3-Phase Power + Control Ladder + TON Auto-Off)
// Slide 2: Forward / Reverse Starter (Phase-Swap Power + Cross-Interlock Ladder)
// Slide 3: Automatic Star-Delta (Y-Δ) Starter (6-Terminal Power + Timer Ladder)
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
    const barY = type === 'NO' ? (pressed ? y : y - 8) : (pressed ? y + 9 : y + 2);
    const plungerY = pressed ? y - 18 : y - 25;
    const cColor = pressed ? '#ffffff' : (isClosed ? (energized ? '#34d399' : '#f59e0b') : '#64748b');
    return `
      <g>
        <circle cx="${x}" cy="${y}" r="3" fill="${energized || pressed ? '#34d399' : '#94a3b8'}"/>
        <circle cx="${x + 22}" cy="${y}" r="3" fill="${isClosed && (energized || pressed) ? '#34d399' : '#64748b'}"/>
        <rect x="${x + 3}" y="${plungerY}" width="16" height="5" rx="2" fill="${capColor}"/>
        <line x1="${x + 11}" y1="${plungerY + 5}" x2="${x + 11}" y2="${barY}" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="2 2"/>
        <line x1="${x - 1}" y1="${barY}" x2="${x + 23}" y2="${barY}" stroke="${cColor}" stroke-width="2.8" stroke-linecap="round"/>
        ${pressed ? `<circle cx="${x + 11}" cy="${y}" r="14" fill="${capColor}" opacity="0.26"/>` : ''}
        <text x="${x + 11}" y="${y - 29}" class="svg-label-bold" style="font-size:9.5px">${label}</text>
        <text x="${x + 11}" y="${y + 17}" class="svg-label" style="font-size:8.5px" fill="${pressed ? capColor : '#94a3b8'}">${pressed ? 'PRESS' : sub}</text>
      </g>
    `;
  }

  // Reusable 3-Pole IEC Mechanical Contactor Switch Blades (Textbook Style!)
  function draw3PoleBlades(x1, x2, x3, yTop, yBot, isClosed, label, sub, colorOn) {
    const c = isClosed ? colorOn : '#94a3b8';
    const tipX = (x) => (isClosed ? x : x - 11);
    const yMid = (yTop + yBot) / 2;
    return `
      <g>
        <line x1="${x1 - 16}" y1="${yMid}" x2="${x3 + 6}" y2="${yMid}" stroke="${isClosed ? colorOn : '#64748b'}" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="${x1}" y1="${yBot}" x2="${tipX(x1)}" y2="${yTop}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${x2}" y1="${yBot}" x2="${tipX(x2)}" y2="${yTop}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="${x3}" y1="${yBot}" x2="${tipX(x3)}" y2="${yTop}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="${x1}" cy="${yTop}" r="3" fill="${c}"/><circle cx="${x1}" cy="${yBot}" r="3" fill="${c}"/>
        <circle cx="${x2}" cy="${yTop}" r="3" fill="${c}"/><circle cx="${x2}" cy="${yBot}" r="3" fill="${c}"/>
        <circle cx="${x3}" cy="${yTop}" r="3" fill="${c}"/><circle cx="${x3}" cy="${yBot}" r="3" fill="${c}"/>
        <text x="${x1 - 46}" y="${yMid - 4}" class="svg-label-bold" fill="${isClosed ? colorOn : '#f87171'}" style="font-size:10.5px">${label}</text>
        <text x="${x1 - 46}" y="${yMid + 10}" class="svg-label" fill="${isClosed ? colorOn : '#38bdf8'}">${sub}</text>
      </g>
    `;
  }

  // ==========================================================================
  // SLIDE 1: DOL MOTOR STARTER — OPTION A (IEC POWER CIRCUIT <-> CONTROL LADDER)
  // ==========================================================================
  const dol = {
    running: false, olrTripped: false, timerEnabled: true,
    presetSec: 10, elapsedSec: 0, timerDone: false,
    startPressed: false, stopPressed: false, tickHandle: null,
    linkMode: 'STAR',
    view: 'power', // 'power' | 'control'
    traceStep: 0   // 0=off, 1=source->contact, 2=coil/blades, 3=full continuous motor
  };
  const dEls = {
    svg: document.getElementById('dolSvgContainer'),
    canvasTitle: document.getElementById('dolCanvasTitle'),
    viewTabs: document.querySelectorAll('#dolViewTabs [data-dol-view]'),
    btnLink: document.getElementById('btnDolLinkMode'),
    banner: document.getElementById('dolStatusBanner'),
    statusText: document.getElementById('dolStatusText'),
    statusRight: document.getElementById('dolStatusRight'),
    canvasState: document.getElementById('dolCanvasState'),
    flowBox: document.getElementById('dolFlowBox'),
    btnStart: document.getElementById('btnDolStart'),
    btnStop: document.getElementById('btnDolStop'),
    btnTimer: document.getElementById('btnDolTimerToggle'),
    btnOlr: document.getElementById('btnDolOlr'),
    btnReset: document.getElementById('dolResetBtn'),
    slider: document.getElementById('dolPresetSlider'),
    presetVal: document.getElementById('dolPresetVal'),
    rotor: document.getElementById('dolMotorRotor'),
    spec: document.getElementById('dolMotorSpec'),
    badge: document.getElementById('dolMotorBadge')
  };

  function renderDolPowerSvg(run) {
    const s1 = run && dol.traceStep >= 1;
    const s2 = run && dol.traceStep >= 2;
    const s3 = run && dol.traceStep >= 3;
    const pTop = s1 ? 'live' : 'standby';
    const pMid = s2 ? 'live' : 'off';
    const pBot = s3 ? 'live' : 'off';
    const olrStroke = dol.olrTripped ? '#ef4444' : (s2 ? '#10b981' : '#64748b');
    return `
      <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
        <!-- 3-Phase Supply Top -->
        <text x="200" y="18" class="svg-label-bold" fill="#ef4444">L1 (R)</text>
        <text x="250" y="18" class="svg-label-bold" fill="#f59e0b">L2 (Y)</text>
        <text x="300" y="18" class="svg-label-bold" fill="#38bdf8">L3 (B)</text>

        ${wire('M 200 24 L 200 78', pTop)}
        ${wire('M 250 24 L 250 78', pTop)}
        ${wire('M 300 24 L 300 78', pTop)}

        <!-- 3-Pole MCB Isolator Badge -->
        <rect x="182" y="34" width="136" height="22" rx="5" fill="#111c32" stroke="#10b981" stroke-width="1.5"/>
        <text x="250" y="49" class="svg-label-bold" fill="#34d399">3-POLE MCB (ON)</text>

        <!-- KM1 Main Contactor 3-Pole Mechanical Blades -->
        ${draw3PoleBlades(200, 250, 300, 78, 118, s2, 'Main Contactor', 'KM1 (DOL)', '#34d399')}

        <!-- KM1 -> OLR -->
        ${wire('M 200 118 L 200 160', pMid)}
        ${wire('M 250 118 L 250 160', pMid)}
        ${wire('M 300 118 L 300 160', pMid)}

        <!-- IEC Overload Relay (OLR) Heater Block -->
        <rect x="176" y="160" width="148" height="28" rx="4" fill="#111c32" stroke="${olrStroke}" stroke-width="1.8" stroke-dasharray="5 3"/>
        <path d="M 200 160 L 200 168 L 208 168 L 208 178 L 200 178 L 200 188" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <path d="M 250 160 L 250 168 L 258 168 L 258 178 L 250 178 L 250 188" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <path d="M 300 160 L 300 168 L 308 168 L 308 178 L 300 178 L 300 188" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <text x="386" y="178" class="svg-label-bold" fill="${dol.olrTripped ? '#ef4444' : '#f87171'}">Overload Relay ${dol.olrTripped ? '(TRIP)' : '(OLR)'}</text>

        <!-- OLR -> Motor Top 3 Terminals (U1, V1, W1) -->
        ${wire('M 200 188 L 200 210 L 224 220', pBot)}
        ${wire('M 250 188 L 250 214', pBot)}
        ${wire('M 300 188 L 300 210 L 276 220', pBot)}

        <!-- 6-Terminal Motor M 3~ -->
        ${s3 ? `<circle cx="250" cy="240" r="32" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="250" cy="240" r="24" fill="#060b14" stroke="${s3 ? '#10b981' : (dol.olrTripped ? '#ef4444' : '#cbd5e1')}" stroke-width="2.6"/>
        <text x="250" y="242" class="svg-label-bold" fill="${s3 ? '#34d399' : '#f8fafc'}" style="font-size:15px">M</text>
        <text x="250" y="255" class="svg-label" fill="${s3 ? '#34d399' : '#94a3b8'}">${s3 ? 'RUN ↻' : '3~'}</text>

        <!-- Top 3 Studs: U1, V1, W1 -->
        <circle cx="224" cy="216" r="4.5" fill="${run ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="206" y="216" class="svg-label-bold" fill="#c4b5fd">U1</text>
        <circle cx="250" cy="213" r="4.5" fill="${run ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="239" y="206" class="svg-label-bold" fill="#c4b5fd">V1</text>
        <circle cx="276" cy="216" r="4.5" fill="${run ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="294" y="216" class="svg-label-bold" fill="#c4b5fd">W1</text>

        <!-- Bottom 3 Studs: U2, V2, W2 + Star/Delta Link -->
        ${dol.linkMode === 'STAR'
          ? `<line x1="224" y1="268" x2="276" y2="268" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`
          : `<line x1="224" y1="216" x2="224" y2="268" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>
             <line x1="250" y1="213" x2="250" y2="268" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>
             <line x1="276" y1="216" x2="276" y2="268" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>`
        }
        <circle cx="224" cy="268" r="4.5" fill="${run ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="206" y="272" class="svg-label-bold" fill="#c4b5fd">U2</text>
        <circle cx="250" cy="268" r="4.5" fill="${run ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="250" y="282" class="svg-label-bold" fill="#c4b5fd">V2</text>
        <circle cx="276" cy="268" r="4.5" fill="${run ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="294" y="272" class="svg-label-bold" fill="#c4b5fd">W2</text>

        <!-- Right Info Box -->
        <rect x="415" y="42" width="235" height="92" rx="10" fill="#111c32" stroke="${run ? '#10b981' : '#334155'}" stroke-width="1.6"/>
        <text x="532" y="64" class="svg-label-bold" fill="#38bdf8">DOL POWER STATUS</text>
        <text x="532" y="84" class="svg-label" fill="${run ? '#34d399' : '#94a3b8'}">KM1 Blades: ${run ? 'CLOSED (415V ON)' : 'OPEN (0V)'}</text>
        <text x="532" y="102" class="svg-label" fill="#fbbf24">Terminal Link: ${dol.linkMode} (${dol.linkMode === 'STAR' ? 'U2-V2-W2 Short' : '3 Vertical Bars'})</text>
        <text x="532" y="120" class="svg-label" fill="#94a3b8">TON T1: ${dol.elapsedSec.toFixed(1)}s / ${dol.presetSec}s</text>

        <rect x="415" y="205" width="235" height="58" rx="10" fill="#111c32" stroke="#1e293b" stroke-width="1.5"/>
        <text x="532" y="227" class="svg-label-bold" fill="#e2e8f0">DIRECT-ON-LINE (UP TO 5 HP)</text>
        <text x="532" y="245" class="svg-label" fill="#94a3b8">415V 3-Phase &middot; 50Hz AC</text>
      </svg>
    `;
  }

  function renderDolControlSvg(run, pct) {
    const s1 = run && dol.traceStep >= 1;
    const s2 = run && dol.traceStep >= 2;
    const s3 = run && dol.traceStep >= 3;
    const afterStop = dol.stopPressed ? 'off' : (s1 ? 'live' : 'standby');
    const afterOlr = (dol.olrTripped || dol.stopPressed) ? 'off' : (s1 ? 'live' : 'standby');
    const nw2Live = s3 && dol.timerEnabled;
    return `
      <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
        <text x="44" y="24" class="svg-label-bold" fill="#f59e0b">L (+24V)</text>
        <text x="636" y="24" class="svg-label-bold" fill="#94a3b8">N (0V)</text>
        ${wire('M 44 34 L 44 265', s1 ? 'live' : 'standby')}
        ${wire('M 636 34 L 636 265', s3 ? 'live' : 'off')}

        <text x="20" y="84" class="svg-label">NW1</text>
        <text x="20" y="220" class="svg-label">NW2</text>

        <!-- NW1: Stop PB -> OLR -> Start PB || KM1 Latch -> T1.DN -> KM1 Coil -->
        ${wire('M 44 80 L 92 80', s1 ? 'live' : 'standby')}
        ${drawPB(92, 80, 'Stop PB', 'I0.0 NC', 'NC', dol.stopPressed, s1)}
        ${wire('M 114 80 L 185 80', afterStop)}

        <line x1="185" y1="66" x2="185" y2="94" stroke="${dol.olrTripped ? '#ef4444' : (s1 ? '#34d399' : '#f59e0b')}" stroke-width="3"/>
        <line x1="203" y1="66" x2="203" y2="94" stroke="${dol.olrTripped ? '#ef4444' : (s1 ? '#34d399' : '#f59e0b')}" stroke-width="3"/>
        ${!dol.olrTripped ? `<line x1="183" y1="92" x2="205" y2="68" stroke="${s1 ? '#34d399' : '#f59e0b'}" stroke-width="2.4"/>` : ''}
        <text x="194" y="54" class="svg-label-bold">OLR 95-96</text>

        ${wire('M 203 80 L 296 80', afterOlr)}
        ${drawPB(296, 80, 'Start PB', 'I0.1 NO', 'NO', dol.startPressed, s1)}

        <!-- KM1 Latch Branch -->
        ${wire('M 250 80 L 250 142 L 298 142', s3 ? 'live' : afterOlr)}
        <line x1="298" y1="128" x2="298" y2="156" stroke="${s3 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="316" y1="128" x2="316" y2="156" stroke="${s3 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${s3 ? `<line x1="298" y1="142" x2="316" y2="142" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="307" y="170" class="svg-label" fill="${s3 ? '#34d399' : '#64748b'}">KM1-NO Latch</text>
        ${wire('M 316 142 L 368 142 L 368 80', s3 ? 'live' : 'off')}

        ${wire('M 318 80 L 448 80', s2 ? 'live' : 'off')}
        <line x1="448" y1="66" x2="448" y2="94" stroke="${s2 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="466" y1="66" x2="466" y2="94" stroke="${s2 ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${!dol.timerDone ? `<line x1="446" y1="92" x2="468" y2="68" stroke="${s2 ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
        <text x="457" y="54" class="svg-label-bold">Auto-Off T1.DN</text>

        ${wire('M 466 80 L 542 80', s2 ? 'live' : 'off')}
        ${s3 ? `<circle cx="560" cy="80" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="80" r="18" fill="#111c32" stroke="${s3 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="84" class="svg-label-bold" fill="${s3 ? '#34d399' : '#94a3b8'}">KM1</text>
        ${wire('M 578 80 L 636 80', s3 ? 'live' : 'off')}

        <!-- NW2: TON Auto-Off Timer -->
        ${wire('M 44 216 L 185 216', nw2Live ? 'standby' : 'off')}
        <line x1="185" y1="202" x2="185" y2="230" stroke="${nw2Live ? '#f59e0b' : '#475569'}" stroke-width="3"/>
        <line x1="203" y1="202" x2="203" y2="230" stroke="${nw2Live ? '#f59e0b' : '#475569'}" stroke-width="3"/>
        ${run ? `<line x1="185" y1="216" x2="203" y2="216" stroke="#f59e0b" stroke-width="3"/>` : ''}
        <text x="194" y="192" class="svg-label-bold">KM1-NO</text>
        ${wire('M 203 216 L 365 216', nw2Live ? 'standby' : 'off')}
        <rect x="365" y="188" width="175" height="54" rx="10" fill="#111c32" stroke="${nw2Live ? '#f59e0b' : '#334155'}" stroke-width="2"/>
        <text x="452" y="207" class="svg-label-bold" fill="${nw2Live ? '#fbbf24' : '#94a3b8'}">TON T1 (${dol.elapsedSec.toFixed(1)}s / ${dol.presetSec}s)</text>
        <rect x="382" y="220" width="140" height="7" rx="3.5" fill="#1e293b"/>
        <rect x="382" y="220" width="${(1.4 * pct).toFixed(1)}" height="7" rx="3.5" fill="#f59e0b"/>
        ${wire('M 540 216 L 636 216', nw2Live ? 'standby' : 'off')}
      </svg>
    `;
  }

  function renderDol() {
    const run = dol.running && !dol.olrTripped && !dol.stopPressed;
    const pct = Math.min(100, (dol.elapsedSec / dol.presetSec) * 100);
    const left = Math.max(0, dol.presetSec - dol.elapsedSec).toFixed(1);

    if (dEls.canvasTitle) {
      dEls.canvasTitle.textContent = dol.view === 'power'
        ? 'IEC 3-Phase DOL Power Circuit — Live KM1 Contactor Blades & 6-Terminal Motor'
        : 'DOL Control Ladder Logic — Single Stop PB + KM1 Latch + TON Auto-Off Timer';
    }
    if (dEls.btnLink) dEls.btnLink.textContent = `Motor Link: ${dol.linkMode} (${dol.linkMode === 'STAR' ? 'Y' : 'Δ'})`;

    dEls.svg.innerHTML = dol.view === 'power'
      ? renderDolPowerSvg(run)
      : renderDolControlSvg(run, pct);

    if (dol.olrTripped) {
      dEls.banner.className = 'status-banner fault';
      dEls.statusText.textContent = 'OVERLOAD TRIP (OLR 95-96 OPEN) — Motor stopped safely.';
      dEls.statusRight.textContent = 'FAULT: OLR TRIP';
      dEls.canvasState.className = 'canvas-state is-fault'; dEls.canvasState.textContent = 'KM1: TRIPPED (OLR OPEN)';
      dEls.flowBox.className = 'flow-terminal fault'; dEls.flowBox.textContent = 'OLR TRIPPED: 3-Phase KM1 Contactor Blades dropped open immediately.';
    } else if (run) {
      dEls.banner.className = 'status-banner running';
      dEls.statusText.textContent = dol.timerEnabled
        ? `DOL RUNNING (KM1 LATCHED) — 3-Phase 415V feeding Motor | Auto-Off in ${left}s.`
        : 'DOL RUNNING (KM1 LATCHED) — Continuous 3-Phase 415V Operation.';
      dEls.statusRight.textContent = dol.timerEnabled ? `TON T1: ${left}s left` : 'TON T1: OFF';
      dEls.canvasState.className = 'canvas-state is-live'; dEls.canvasState.textContent = 'KM1: RUNNING (415V 3-PHASE)';
      dEls.flowBox.className = 'flow-terminal';
      dEls.flowBox.textContent = `POWER: L1-L2-L3 -> KM1 Blades (Closed) -> OLR -> M3~ | CONTROL: KM1 Latched (${dol.elapsedSec.toFixed(1)}s / ${dol.presetSec}s)`;
    } else {
      dEls.banner.className = 'status-banner standby';
      dEls.statusText.textContent = dol.timerDone
        ? `AUTO-STOPPED BY TON T1 — Timer reached ${dol.presetSec}s.`
        : 'STANDBY — Press Start PB (I0.1) to energize KM1.';
      dEls.statusRight.textContent = `TON T1: Ready (${dol.presetSec}.0s)`;
      dEls.canvasState.className = 'canvas-state'; dEls.canvasState.textContent = 'KM1: STANDBY';
      dEls.flowBox.className = 'flow-terminal standby';
      dEls.flowBox.textContent = 'STANDBY: 415V waiting at KM1 Power Blades | Press Start PB to latch.';
    }

    dEls.btnTimer.textContent = `⏱ Auto-Off: ${dol.timerEnabled ? 'ON' : 'OFF'}`;
    dEls.btnTimer.className = `ctrl-btn btn-amber ${dol.timerEnabled ? 'active' : ''}`;
    dEls.btnOlr.className = `ctrl-btn btn-danger-outline ${dol.olrTripped ? 'active' : ''}`;
    dEls.presetVal.textContent = `${dol.presetSec} s`;
    dEls.rotor.className = `motor-rotor ${run ? 'running spin-cw' : (dol.olrTripped ? 'fault' : '')}`;
    dEls.spec.textContent = run ? 'RUNNING · 415V 50Hz (100% V)' : (dol.olrTripped ? 'TRIPPED · OLR OPEN' : 'STOPPED · 415V Standby');
    dEls.badge.className = `motor-badge ${run ? 'run' : (dol.olrTripped ? 'fault' : '')}`;
    dEls.badge.textContent = run ? 'RUN' : (dol.olrTripped ? 'TRIP' : 'STOP');
  }

  dEls.viewTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      dEls.viewTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      dol.view = tab.getAttribute('data-dol-view');
      renderDol();
    });
  });

  function startDolTick() {
    if (dol.tickHandle) return;
    dol.tickHandle = setInterval(() => {
      if (dol.running && dol.timerEnabled && !dol.olrTripped) {
        dol.elapsedSec += 0.1;
        if (dol.elapsedSec >= dol.presetSec) { dol.elapsedSec = dol.presetSec; dol.running = false; dol.timerDone = true; clearInterval(dol.tickHandle); dol.tickHandle = null; }
        renderDol();
      }
    }, 100);
  }

  dEls.btnStart.addEventListener('click', () => {
    dol.startPressed = true; dEls.btnStart.classList.add('is-pressed');
    if (!dol.olrTripped) {
      dol.running = true; dol.timerDone = false; dol.elapsedSec = 0; dol.traceStep = 1;
      startDolTick();
      setTimeout(() => { if (dol.running) { dol.traceStep = 2; renderDol(); } }, 240);
      setTimeout(() => { if (dol.running) { dol.traceStep = 3; renderDol(); } }, 500);
    }
    renderDol();
    setTimeout(() => { dol.startPressed = false; dEls.btnStart.classList.remove('is-pressed'); renderDol(); }, 340);
  });
  dEls.btnStop.addEventListener('click', () => {
    dol.stopPressed = true; dEls.btnStop.classList.add('is-pressed');
    dol.running = false; dol.elapsedSec = 0; dol.timerDone = false; dol.traceStep = 0;
    if (dol.tickHandle) { clearInterval(dol.tickHandle); dol.tickHandle = null; }
    renderDol();
    setTimeout(() => { dol.stopPressed = false; dEls.btnStop.classList.remove('is-pressed'); renderDol(); }, 340);
  });
  dEls.btnTimer.addEventListener('click', () => { dol.timerEnabled = !dol.timerEnabled; if (!dol.timerEnabled) dol.elapsedSec = 0; renderDol(); });
  dEls.btnOlr.addEventListener('click', () => {
    dol.olrTripped = !dol.olrTripped;
    if (dol.olrTripped) { dol.running = false; dol.traceStep = 0; if (dol.tickHandle) { clearInterval(dol.tickHandle); dol.tickHandle = null; } }
    renderDol();
  });
  dEls.slider.addEventListener('input', (e) => { dol.presetSec = Number(e.target.value); if (dol.elapsedSec > dol.presetSec) dol.elapsedSec = 0; renderDol(); });
  dEls.btnReset.addEventListener('click', () => {
    dol.running = false; dol.olrTripped = false; dol.elapsedSec = 0; dol.timerDone = false; dol.traceStep = 0;
    if (dol.tickHandle) { clearInterval(dol.tickHandle); dol.tickHandle = null; }
    renderDol();
  });
  if (dEls.btnLink) {
    dEls.btnLink.addEventListener('click', () => {
      dol.linkMode = dol.linkMode === 'STAR' ? 'DELTA' : 'STAR';
      renderDol();
    });
  }
  renderDol();

  // ==========================================================================
  // SLIDE 2: FORWARD / REVERSE STARTER — OPTION A (BIG POWER IEC <-> CONTROL LADDER TABS)
  // ==========================================================================
  const fr = {
    dir: 'STOP', olrTripped: false, interlockBlocked: false,
    fwdPressed: false, revPressed: false, stopPressed: false,
    linkMode: 'STAR',
    view: 'power', // 'power' | 'control'
    traceStep: 0   // 0=off, 1=source, 2=contactor blades, 3=motor continuous
  };
  const fEls = {
    svg: document.getElementById('frSvgContainer'),
    canvasTitle: document.getElementById('frCanvasTitle'),
    viewTabs: document.querySelectorAll('#frViewTabs [data-fr-view]'),
    btnLink: document.getElementById('btnFrLinkMode'),
    banner: document.getElementById('frStatusBanner'),
    statusText: document.getElementById('frStatusText'),
    statusRight: document.getElementById('frStatusRight'),
    canvasState: document.getElementById('frCanvasState'),
    flowBox: document.getElementById('frFlowBox'),
    btnFwd: document.getElementById('btnFrFwd'),
    btnStop: document.getElementById('btnFrStop'),
    btnRev: document.getElementById('btnFrRev'),
    btnOlr: document.getElementById('btnFrOlr'),
    btnReset: document.getElementById('frResetBtn'),
    rotor: document.getElementById('frMotorRotor'),
    spec: document.getElementById('frMotorSpec'),
    badge: document.getElementById('frMotorBadge')
  };

  function renderFrPowerSvg(fwd, rev, anyRun) {
    const s1 = anyRun && fr.traceStep >= 1;
    const s2 = anyRun && fr.traceStep >= 2;
    const s3 = anyRun && fr.traceStep >= 3;
    const supMode = s1 ? 'live' : 'standby';
    const fwdOut = (fwd && s2) ? 'live' : 'off';
    const revOut = (rev && s2) ? 'live' : 'off';
    const motMode = s3 ? 'live' : 'off';
    const olrStroke = fr.olrTripped ? '#ef4444' : (s2 ? '#10b981' : '#64748b');

    return `
      <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
        <!-- 3-Phase Top Supply Labels -->
        <text x="155" y="18" class="svg-label-bold" fill="#ef4444">L1 (R)</text>
        <text x="205" y="18" class="svg-label-bold" fill="#f59e0b">L2 (Y)</text>
        <text x="255" y="18" class="svg-label-bold" fill="#38bdf8">L3 (B)</text>

        <!-- Main Supply Verticals -> KM1 (Forward Contactor) -->
        ${wire('M 155 24 L 155 82', supMode)}
        ${wire('M 205 24 L 205 82', supMode)}
        ${wire('M 255 24 L 255 82', supMode)}

        <!-- Tapped Horizontal Supply Branches -> KM2 (Reverse Contactor) -->
        ${wire('M 155 62 L 435 62 L 435 82', rev ? 'live' : 'standby')}
        ${wire('M 205 46 L 485 46 L 485 82', rev ? 'live' : 'standby')}
        ${wire('M 255 30 L 535 30 L 535 82', rev ? 'live' : 'standby')}
        <circle cx="155" cy="62" r="4" fill="#f59e0b"/>
        <circle cx="205" cy="46" r="4" fill="#f59e0b"/>
        <circle cx="255" cy="30" r="4" fill="#f59e0b"/>

        <!-- KM1 (Forward Contactor) 3-Pole Mechanical Blades -->
        ${draw3PoleBlades(155, 205, 255, 82, 118, fwd && s2, 'FWD Contactor', 'KM1', '#34d399')}

        <!-- KM2 (Reverse Contactor) 3-Pole Mechanical Blades -->
        ${draw3PoleBlades(435, 485, 535, 82, 118, rev && s2, 'REV Contactor', 'KM2', '#38bdf8')}

        <!-- KM1 Output Straight Down -> OLR -->
        ${wire('M 155 118 L 155 166', fwdOut)}
        ${wire('M 205 118 L 205 166', fwdOut)}
        ${wire('M 255 118 L 255 166', fwdOut)}

        <!-- KM2 Output Phase-Swap Bus (L1 -> W1, L2 -> V1, L3 -> U1) -->
        ${wire('M 435 118 L 435 130 L 255 130', revOut)}
        ${wire('M 485 118 L 485 144 L 205 144', revOut)}
        ${wire('M 535 118 L 535 158 L 155 158', revOut)}
        <circle cx="255" cy="130" r="3.5" fill="${rev ? '#38bdf8' : '#475569'}"/>
        <circle cx="205" cy="144" r="3.5" fill="${rev ? '#38bdf8' : '#475569'}"/>
        <circle cx="155" cy="158" r="3.5" fill="${rev ? '#38bdf8' : '#475569'}"/>
        <text x="485" y="176" class="svg-label-bold" fill="${rev ? '#38bdf8' : '#94a3b8'}">PHASE SWAP (L1 &harr; L3)</text>
        <text x="485" y="190" class="svg-label" fill="${rev ? '#38bdf8' : '#64748b'}">KM2 sends L3&rarr;U1, L2&rarr;V1, L1&rarr;W1</text>

        <!-- IEC Overload Relay (OLR) Heater Block -->
        <rect x="132" y="166" width="146" height="28" rx="4" fill="#111c32" stroke="${olrStroke}" stroke-width="1.8" stroke-dasharray="5 3"/>
        <!-- 3 IEC Thermal Element Steps -->
        <path d="M 155 166 L 155 174 L 163 174 L 163 184 L 155 184 L 155 194" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <path d="M 205 166 L 205 174 L 213 174 L 213 184 L 205 184 L 205 194" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <path d="M 255 166 L 255 174 L 263 174 L 263 184 L 255 184 L 255 194" fill="none" stroke="${olrStroke}" stroke-width="2.4"/>
        <text x="336" y="184" class="svg-label-bold" fill="${fr.olrTripped ? '#ef4444' : '#f87171'}">Overload Relay ${fr.olrTripped ? '(TRIP)' : '(OLR)'}</text>

        <!-- OLR Output -> Motor Top 3 Terminals (U1, V1, W1) -->
        ${wire('M 155 194 L 155 214 L 182 224', motMode)}
        ${wire('M 205 194 L 205 218', motMode)}
        ${wire('M 255 194 L 255 214 L 228 224', motMode)}

        <!-- 6-Terminal 3-Phase Induction Motor (M 3~) -->
        ${anyRun ? `<circle cx="205" cy="242" r="32" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="205" cy="242" r="24" fill="#060b14" stroke="${anyRun ? '#10b981' : (fr.olrTripped ? '#ef4444' : '#cbd5e1')}" stroke-width="2.6"/>
        <text x="205" y="244" class="svg-label-bold" fill="${anyRun ? '#34d399' : '#f8fafc'}" style="font-size:15px">M</text>
        <text x="205" y="257" class="svg-label" fill="${anyRun ? '#34d399' : '#94a3b8'}">${fwd ? 'CW ↻' : (rev ? 'CCW ↺' : '3~')}</text>

        <!-- Top 3 Studs: U1, V1, W1 -->
        <circle cx="179" cy="218" r="4.5" fill="${anyRun ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="163" y="218" class="svg-label-bold" fill="#c4b5fd">U1</text>
        <circle cx="205" cy="215" r="4.5" fill="${anyRun ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="194" y="208" class="svg-label-bold" fill="#c4b5fd">V1</text>
        <circle cx="231" cy="218" r="4.5" fill="${anyRun ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="247" y="218" class="svg-label-bold" fill="#c4b5fd">W1</text>

        <!-- Bottom 3 Studs: U2, V2, W2 + Brass Star/Delta Link -->
        ${fr.linkMode === 'STAR'
          ? `<line x1="179" y1="270" x2="231" y2="270" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`
          : `<line x1="179" y1="218" x2="179" y2="270" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>
             <line x1="205" y1="215" x2="205" y2="270" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>
             <line x1="231" y1="218" x2="231" y2="270" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="3 2"/>`
        }
        <circle cx="179" cy="270" r="4.5" fill="${anyRun ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="161" y="274" class="svg-label-bold" fill="#c4b5fd">U2</text>
        <circle cx="205" cy="270" r="4.5" fill="${anyRun ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="205" y="283" class="svg-label-bold" fill="#c4b5fd">V2</text>
        <circle cx="231" cy="270" r="4.5" fill="${anyRun ? '#f59e0b' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="249" y="274" class="svg-label-bold" fill="#c4b5fd">W2</text>

        <!-- Right Status Card inside Canvas -->
        <rect x="372" y="212" width="246" height="62" rx="10" fill="#111c32" stroke="${anyRun ? '#10b981' : '#334155'}" stroke-width="1.6"/>
        <text x="495" y="232" class="svg-label-bold" fill="#e2e8f0">TERMINAL LINK: ${fr.linkMode}</text>
        <text x="495" y="248" class="svg-label" fill="${anyRun ? '#34d399' : '#94a3b8'}">${fr.linkMode === 'STAR' ? 'U2-V2-W2 Shorted (Star Point)' : '3 Vertical Delta Links'}</text>
        <text x="495" y="263" class="svg-label" fill="#94a3b8">Phase Seq: ${fwd ? 'L1-L2-L3 (CW)' : (rev ? 'L3-L2-L1 (CCW)' : 'Standby')}</text>
      </svg>
    `;
  }

  function renderFrControlSvg(fwd, rev, anyRun, feedOk) {
    return `
      <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
        <text x="44" y="24" class="svg-label-bold" fill="#f59e0b">L (+24V)</text>
        <text x="636" y="24" class="svg-label-bold" fill="#94a3b8">N (0V)</text>
        ${wire('M 44 34 L 44 265', anyRun ? 'live' : 'standby')}
        ${wire('M 636 34 L 636 265', anyRun ? 'live' : 'off')}

        <!-- Common Stop PB & OLR 95-96 -->
        ${wire('M 44 82 L 82 82', anyRun ? 'live' : 'standby')}
        ${drawPB(82, 82, 'STOP PB', 'NC', 'NC', fr.stopPressed, anyRun)}
        ${wire('M 104 82 L 152 82', fr.stopPressed ? 'off' : (anyRun ? 'live' : 'standby'))}

        <!-- OLR 95-96 NC -->
        <line x1="152" y1="68" x2="152" y2="96" stroke="${fr.olrTripped ? '#ef4444' : (anyRun ? '#34d399' : '#f59e0b')}" stroke-width="3"/>
        <line x1="170" y1="68" x2="170" y2="96" stroke="${fr.olrTripped ? '#ef4444' : (anyRun ? '#34d399' : '#f59e0b')}" stroke-width="3"/>
        ${!fr.olrTripped ? `<line x1="150" y1="94" x2="172" y2="70" stroke="${anyRun ? '#34d399' : '#f59e0b'}" stroke-width="2.4"/>` : ''}
        <text x="161" y="56" class="svg-label-bold">OLR 95-96</text>

        ${wire('M 170 82 L 214 82', feedOk ? (anyRun ? 'live' : 'standby') : 'off')}
        ${wire('M 214 82 L 214 196', feedOk ? (anyRun ? 'live' : 'standby') : 'off')}

        <!-- NW1: FWD PB || KM1 Latch -> KM2-NC Interlock -> KM1 Coil -->
        ${wire('M 214 82 L 274 82', feedOk ? (fwd ? 'live' : 'standby') : 'off')}
        ${drawPB(274, 82, 'FWD PB', 'NO', 'NO', fr.fwdPressed, fwd)}

        <!-- KM1 Holding Latch Branch -->
        ${wire('M 244 82 L 244 134 L 276 134', fwd ? 'live' : (feedOk ? 'standby' : 'off'))}
        <line x1="276" y1="122" x2="276" y2="146" stroke="${fwd ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="294" y1="122" x2="294" y2="146" stroke="${fwd ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${fwd ? `<line x1="276" y1="134" x2="294" y2="134" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="285" y="158" class="svg-label" fill="${fwd ? '#34d399' : '#64748b'}">KM1-NO Latch</text>
        ${wire('M 294 134 L 332 134 L 332 82', fwd ? 'live' : 'off')}

        ${wire('M 296 82 L 420 82', fwd ? 'live' : 'off')}
        <!-- KM2-NC Cross Interlock -->
        <line x1="420" y1="68" x2="420" y2="96" stroke="${rev ? '#ef4444' : (fwd ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        <line x1="438" y1="68" x2="438" y2="96" stroke="${rev ? '#ef4444' : (fwd ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        ${!rev ? `<line x1="418" y1="94" x2="440" y2="70" stroke="${fwd ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
        <text x="429" y="56" class="svg-label-bold">KM2-NC</text>
        <text x="429" y="110" class="svg-label" fill="${rev ? '#ef4444' : '#34d399'}">${rev ? 'LOCKED OPEN' : 'CLOSED'}</text>

        ${wire('M 438 82 L 542 82', fwd ? 'live' : 'off')}
        ${fwd ? `<circle cx="560" cy="82" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="82" r="18" fill="#111c32" stroke="${fwd ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="86" class="svg-label-bold" fill="${fwd ? '#34d399' : '#94a3b8'}">KM1</text>
        <text x="560" y="54" class="svg-label-bold">FWD Coil</text>
        ${wire('M 578 82 L 636 82', fwd ? 'live' : 'off')}

        <!-- NW2: REV PB || KM2 Latch -> KM1-NC Interlock -> KM2 Coil -->
        ${wire('M 214 196 L 274 196', feedOk ? (rev ? 'live' : 'standby') : 'off')}
        ${drawPB(274, 196, 'REV PB', 'NO', 'NO', fr.revPressed, rev)}

        <!-- KM2 Holding Latch Branch -->
        ${wire('M 244 196 L 244 248 L 276 248', rev ? 'live' : (feedOk ? 'standby' : 'off'))}
        <line x1="276" y1="236" x2="276" y2="260" stroke="${rev ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="294" y1="236" x2="294" y2="260" stroke="${rev ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${rev ? `<line x1="276" y1="248" x2="294" y2="248" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="285" y="272" class="svg-label" fill="${rev ? '#34d399' : '#64748b'}">KM2-NO Latch</text>
        ${wire('M 294 248 L 332 248 L 332 196', rev ? 'live' : 'off')}

        ${wire('M 296 196 L 420 196', rev ? 'live' : 'off')}
        <!-- KM1-NC Cross Interlock -->
        <line x1="420" y1="182" x2="420" y2="210" stroke="${fwd ? '#ef4444' : (rev ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        <line x1="438" y1="182" x2="438" y2="210" stroke="${fwd ? '#ef4444' : (rev ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        ${!fwd ? `<line x1="418" y1="208" x2="440" y2="184" stroke="${rev ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}
        <text x="429" y="170" class="svg-label-bold">KM1-NC</text>
        <text x="429" y="224" class="svg-label" fill="${fwd ? '#ef4444' : '#34d399'}">${fwd ? 'LOCKED OPEN' : 'CLOSED'}</text>

        ${wire('M 438 196 L 542 196', rev ? 'live' : 'off')}
        ${rev ? `<circle cx="560" cy="196" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="196" r="18" fill="#111c32" stroke="${rev ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="200" class="svg-label-bold" fill="${rev ? '#34d399' : '#94a3b8'}">KM2</text>
        <text x="560" y="168" class="svg-label-bold">REV Coil</text>
        ${wire('M 578 196 L 636 196', rev ? 'live' : 'off')}
      </svg>
    `;
  }

  function renderFr() {
    const fwd = fr.dir === 'FWD' && !fr.olrTripped && !fr.stopPressed;
    const rev = fr.dir === 'REV' && !fr.olrTripped && !fr.stopPressed;
    const anyRun = fwd || rev;
    const feedOk = !fr.olrTripped && !fr.stopPressed;

    if (fEls.canvasTitle) {
      fEls.canvasTitle.textContent = fr.view === 'power'
        ? 'IEC 3-Phase Reversing Power Circuit — Live Contactor Blades & 6-Terminal Motor'
        : 'IEC Control Ladder Logic — Cross-Wired NC Interlock & Holding Latches';
    }
    if (fEls.btnLink) fEls.btnLink.textContent = `Motor Link: ${fr.linkMode} (${fr.linkMode === 'STAR' ? 'Y' : 'Δ'})`;

    fEls.svg.innerHTML = fr.view === 'power'
      ? renderFrPowerSvg(fwd, rev, anyRun)
      : renderFrControlSvg(fwd, rev, anyRun, feedOk);

    if (fr.olrTripped) {
      fEls.banner.className = 'status-banner fault'; fEls.statusText.textContent = 'OLR OVERLOAD TRIP — Both FWD & REV disabled.';
      fEls.statusRight.textContent = 'FAULT: OLR'; fEls.canvasState.className = 'canvas-state is-fault'; fEls.canvasState.textContent = 'MOTOR: TRIPPED';
      fEls.flowBox.className = 'flow-terminal fault'; fEls.flowBox.textContent = 'OVERLOAD PROTECTION ACTIVE: Reset OLR before restarting.';
    } else if (fwd) {
      fEls.banner.className = 'status-banner running';
      fEls.statusText.textContent = fr.interlockBlocked ? 'INTERLOCK PROTECTED! KM1-NC blocked REV — Press STOP first!' : 'FORWARD RUNNING (CW) — KM1 3-Pole Blades CLOSED (L1→U1, L2→V1, L3→W1).';
      fEls.statusRight.textContent = 'DIR: CW (L1-L2-L3)'; fEls.canvasState.className = 'canvas-state is-live'; fEls.canvasState.textContent = 'KM1: FORWARD (CW) · KM2 LOCKED';
      fEls.flowBox.className = 'flow-terminal'; fEls.flowBox.textContent = 'POWER: L1→U1, L2→V1, L3→W1 via KM1 Blades | CONTROL: KM1 Latched & KM1-NC OPEN.';
    } else if (rev) {
      fEls.banner.className = 'status-banner running';
      fEls.statusText.textContent = fr.interlockBlocked ? 'INTERLOCK PROTECTED! KM2-NC blocked FWD — Press STOP first!' : 'REVERSE RUNNING (CCW) — KM2 3-Pole Blades CLOSED (L1↔L3 Swapped!).';
      fEls.statusRight.textContent = 'DIR: CCW (L3-L2-L1)'; fEls.canvasState.className = 'canvas-state is-live'; fEls.canvasState.textContent = 'KM2: REVERSE (CCW) · KM1 LOCKED';
      fEls.flowBox.className = 'flow-terminal'; fEls.flowBox.textContent = 'POWER: KM2 swapped L3→U1, L2→V1, L1→W1 -> Motor CCW | CONTROL: KM2-NC OPEN.';
    } else {
      fEls.banner.className = 'status-banner standby'; fEls.statusText.textContent = 'STANDBY — Select FWD or REV to energize contactor.';
      fEls.statusRight.textContent = 'INTERLOCK: SAFE'; fEls.canvasState.className = 'canvas-state'; fEls.canvasState.textContent = 'MOTOR: STOPPED';
      fEls.flowBox.className = 'flow-terminal standby'; fEls.flowBox.textContent = 'READY: KM1 (FWD) & KM2 (REV) contactors open.';
    }

    fEls.rotor.className = `motor-rotor ${fwd ? 'running spin-cw' : (rev ? 'running spin-ccw' : (fr.olrTripped ? 'fault' : ''))}`;
    fEls.spec.textContent = fwd ? 'FORWARD (CW) · L1-L2-L3' : (rev ? 'REVERSE (CCW) · L3-L2-L1' : 'STOPPED · Phase Seq: None');
    fEls.badge.className = `motor-badge ${anyRun ? 'run' : (fr.olrTripped ? 'fault' : '')}`;
    fEls.badge.textContent = fwd ? 'FWD' : (rev ? 'REV' : (fr.olrTripped ? 'TRIP' : 'STOP'));
  }

  fEls.viewTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      fEls.viewTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      fr.view = tab.getAttribute('data-fr-view');
      renderFr();
    });
  });

  fEls.btnFwd.addEventListener('click', () => {
    fr.fwdPressed = true; fEls.btnFwd.classList.add('is-pressed');
    if (!fr.olrTripped) {
      if (fr.dir === 'REV') fr.interlockBlocked = true;
      else {
        fr.dir = 'FWD'; fr.interlockBlocked = false; fr.traceStep = 1;
        setTimeout(() => { if (fr.dir === 'FWD') { fr.traceStep = 2; renderFr(); } }, 240);
        setTimeout(() => { if (fr.dir === 'FWD') { fr.traceStep = 3; renderFr(); } }, 500);
      }
    }
    renderFr();
    setTimeout(() => { fr.fwdPressed = false; fEls.btnFwd.classList.remove('is-pressed'); renderFr(); }, 340);
  });
  fEls.btnRev.addEventListener('click', () => {
    fr.revPressed = true; fEls.btnRev.classList.add('is-pressed');
    if (!fr.olrTripped) {
      if (fr.dir === 'FWD') fr.interlockBlocked = true;
      else {
        fr.dir = 'REV'; fr.interlockBlocked = false; fr.traceStep = 1;
        setTimeout(() => { if (fr.dir === 'REV') { fr.traceStep = 2; renderFr(); } }, 240);
        setTimeout(() => { if (fr.dir === 'REV') { fr.traceStep = 3; renderFr(); } }, 500);
      }
    }
    renderFr();
    setTimeout(() => { fr.revPressed = false; fEls.btnRev.classList.remove('is-pressed'); renderFr(); }, 340);
  });
  fEls.btnStop.addEventListener('click', () => {
    fr.stopPressed = true; fEls.btnStop.classList.add('is-pressed'); fr.dir = 'STOP'; fr.interlockBlocked = false; fr.traceStep = 0; renderFr();
    setTimeout(() => { fr.stopPressed = false; fEls.btnStop.classList.remove('is-pressed'); renderFr(); }, 340);
  });
  fEls.btnOlr.addEventListener('click', () => { fr.olrTripped = !fr.olrTripped; if (fr.olrTripped) fr.dir = 'STOP'; renderFr(); });
  fEls.btnReset.addEventListener('click', () => { fr.dir = 'STOP'; fr.olrTripped = false; fr.interlockBlocked = false; renderFr(); });
  if (fEls.btnLink) {
    fEls.btnLink.addEventListener('click', () => {
      fr.linkMode = fr.linkMode === 'STAR' ? 'DELTA' : 'STAR';
      renderFr();
    });
  }
  renderFr();

  // ==========================================================================
  // SLIDE 3: AUTOMATIC STAR-DELTA (Y-Δ) STARTER — OPTION A (EXACT TEXTBOOK IEC POWER <-> CONTROL)
  // ==========================================================================
  const sd = {
    stage: 'STOP', // 'STOP' | 'STAR' | 'DELTA'
    olrTripped: false,
    presetSec: 5,
    elapsedSec: 0,
    startPr: false,
    stopPr: false,
    view: 'power', // 'power' | 'control'
    traceStep: 0   // 0=off, 1=Main KM1, 2=Motor U1-V1-W1 + Star/Delta Coil, 3=Full continuous path
  };

  const sEls = {
    svg: document.getElementById('sdSvgContainer'),
    canvasTitle: document.getElementById('sdCanvasTitle'),
    viewTabs: document.querySelectorAll('#sdViewTabs [data-sd-view]'),
    banner: document.getElementById('sdStatusBanner'),
    statusText: document.getElementById('sdStatusText'),
    statusRight: document.getElementById('sdStatusRight'),
    canvasState: document.getElementById('sdCanvasState'),
    flowBox: document.getElementById('sdFlowBox'),
    btnStart: document.getElementById('btnSdStart'),
    btnStop: document.getElementById('btnSdStop'),
    btnOlr: document.getElementById('btnSdOlr'),
    btnReset: document.getElementById('sdResetBtn'),
    slider: document.getElementById('sdPresetSlider'),
    presetVal: document.getElementById('sdPresetVal'),
    rotor: document.getElementById('sdMotorRotor'),
    spec: document.getElementById('sdMotorSpec'),
    badge: document.getElementById('sdMotorBadge')
  };

  function renderSdPowerSvg(mainOn, isStar, isDelta, left) {
    const s1 = mainOn && sd.traceStep >= 1; // Supply -> KM1 Main
    const s2 = mainOn && sd.traceStep >= 2; // KM1 -> U1-V1-W1 & KM2/KM3 closes
    const s3 = mainOn && sd.traceStep >= 3; // Full return through OLR & Star Point / Delta
    const sup = s1 ? 'live' : 'standby';
    const topMot = s2 ? 'live' : 'off';
    const deltaTop = (isDelta && s1) ? 'live' : 'standby';
    const deltaBot = (isDelta && s2) ? 'live' : 'off';
    const starPath = (isStar && s3) ? 'live' : 'off';
    const botMot = ((isDelta && s3) || (isStar && s3)) ? 'live' : 'off';
    const olrStroke = sd.olrTripped ? '#ef4444' : (s3 ? '#10b981' : '#64748b');

    return `
      <svg viewBox="0 0 680 295" xmlns="http://www.w3.org/2000/svg">
        <!-- 3-Phase Top Supply Labels -->
        <text x="125" y="16" class="svg-label-bold" fill="#ef4444">L1</text>
        <text x="165" y="16" class="svg-label-bold" fill="#f59e0b">L2</text>
        <text x="205" y="16" class="svg-label-bold" fill="#38bdf8">L3</text>

        <!-- Main Supply Verticals -> KM1 (Main Contactor) -->
        ${wire('M 125 22 L 125 90', sup)}
        ${wire('M 165 22 L 165 90', sup)}
        ${wire('M 205 22 L 205 90', sup)}

        <!-- Horizontal Branches -> KM3 (Delta Contactor) -->
        ${wire('M 125 66 L 315 66 L 315 90', deltaTop)}
        ${wire('M 165 46 L 355 46 L 355 90', deltaTop)}
        ${wire('M 205 26 L 395 26 L 395 90', deltaTop)}
        <circle cx="125" cy="66" r="3.8" fill="#f59e0b"/>
        <circle cx="165" cy="46" r="3.8" fill="#f59e0b"/>
        <circle cx="205" cy="26" r="3.8" fill="#f59e0b"/>

        <!-- KM1 (Main Contactor) Blades -->
        ${draw3PoleBlades(125, 165, 205, 90, 124, s1, 'Main Contactor', 'KM1', '#34d399')}

        <!-- KM3 (Delta Contactor) Blades -->
        ${draw3PoleBlades(315, 355, 395, 90, 124, isDelta && s2, 'Delta Contactor', 'KM3', '#34d399')}

        <!-- KM2 (Star Contactor) Top Shorted Star Point Bridge + Blades -->
        ${wire('M 520 68 L 600 68', starPath)}
        ${wire('M 520 68 L 520 90', starPath)}
        ${wire('M 560 68 L 560 90', starPath)}
        ${wire('M 600 68 L 600 90', starPath)}
        <circle cx="560" cy="68" r="4" fill="${isStar && s3 ? '#34d399' : '#475569'}"/>
        <text x="560" y="58" class="svg-label-bold" fill="${isStar && s3 ? '#34d399' : '#94a3b8'}">STAR POINT (Y)</text>
        ${draw3PoleBlades(520, 560, 600, 90, 124, isStar && s2, 'Star Contactor', 'KM2', '#34d399')}

        <!-- KM1 Main Output -> Motor Top 3 Studs (U1, V1, W1) -->
        ${wire('M 125 124 L 125 186 L 142 196', topMot)}
        ${wire('M 165 124 L 165 190', topMot)}
        ${wire('M 205 124 L 205 186 L 188 196', topMot)}

        <!-- KM3 Delta Output -> Down through OLR -->
        ${wire('M 315 124 L 315 212', deltaBot)}
        ${wire('M 355 124 L 355 212', deltaBot)}
        ${wire('M 395 124 L 395 212', deltaBot)}

        <!-- KM2 Star Output Taps -> Connects into Delta Output Lines above OLR! -->
        ${wire('M 520 124 L 520 148 L 395 148', starPath)}
        ${wire('M 560 124 L 560 168 L 355 168', starPath)}
        ${wire('M 600 124 L 600 188 L 315 188', starPath)}
        <circle cx="395" cy="148" r="3.8" fill="${isStar ? '#34d399' : '#475569'}"/>
        <circle cx="355" cy="168" r="3.8" fill="${isStar ? '#34d399' : '#475569'}"/>
        <circle cx="315" cy="188" r="3.8" fill="${isStar ? '#34d399' : '#475569'}"/>

        <!-- IEC Overload Relay (OLR) on Bottom Winding Return -->
        <rect x="296" y="212" width="118" height="26" rx="4" fill="#111c32" stroke="${olrStroke}" stroke-width="1.8" stroke-dasharray="5 3"/>
        <path d="M 315 212 L 315 219 L 323 219 L 323 229 L 315 229 L 315 238" fill="none" stroke="${olrStroke}" stroke-width="2.2"/>
        <path d="M 355 212 L 355 219 L 363 219 L 363 229 L 355 229 L 355 238" fill="none" stroke="${olrStroke}" stroke-width="2.2"/>
        <path d="M 395 212 L 395 219 L 403 219 L 403 229 L 395 229 L 395 238" fill="none" stroke="${olrStroke}" stroke-width="2.2"/>
        <text x="480" y="229" class="svg-label-bold" fill="${sd.olrTripped ? '#ef4444' : '#f87171'}">Overload Relay ${sd.olrTripped ? '(TRIP)' : '(OLR)'}</text>

        <!-- Bottom 3 Return Loops from OLR -> Motor Bottom Studs (U2, V2, W2) -->
        ${wire('M 395 238 L 395 262 L 138 262 L 138 242', botMot)}
        ${wire('M 315 238 L 315 274 L 165 274 L 165 245', botMot)}
        ${wire('M 355 238 L 355 286 L 192 286 L 192 242', botMot)}

        <!-- 6-Terminal 3-Phase Induction Motor (M 3~) -->
        ${mainOn ? `<circle cx="165" cy="218" r="32" fill="rgba(16,185,129,0.22)"/>` : ''}
        <circle cx="165" cy="218" r="24" fill="#060b14" stroke="${mainOn ? '#10b981' : '#cbd5e1'}" stroke-width="2.6"/>
        <text x="165" y="218" class="svg-label-bold" fill="${mainOn ? '#34d399' : '#f8fafc'}" style="font-size:14px">M</text>
        <text x="165" y="232" class="svg-label" fill="${mainOn ? '#34d399' : '#94a3b8'}">${isStar ? 'STAR Y' : (isDelta ? 'DELTA Δ' : '6-TERM')}</text>

        <!-- Top Studs U1, V1, W1 -->
        <circle cx="138" cy="194" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="118" y="196" class="svg-label-bold" fill="#c4b5fd">U1</text>
        <circle cx="165" cy="191" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="155" y="184" class="svg-label-bold" fill="#c4b5fd">V1</text>
        <circle cx="192" cy="194" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="212" y="196" class="svg-label-bold" fill="#c4b5fd">W1</text>

        <!-- Bottom Studs U2, V2, W2 -->
        <circle cx="138" cy="242" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="118" y="248" class="svg-label-bold" fill="#c4b5fd">U2</text>
        <circle cx="165" cy="245" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="155" y="256" class="svg-label-bold" fill="#c4b5fd">V2</text>
        <circle cx="192" cy="242" r="4.2" fill="${mainOn ? '#10b981' : '#0f172a'}" stroke="#a78bfa" stroke-width="2"/>
        <text x="212" y="248" class="svg-label-bold" fill="#c4b5fd">W2</text>

        <!-- Live Stage Status Pill (Bottom Right) -->
        <rect x="445" y="244" width="215" height="44" rx="9" fill="#111c32" stroke="${mainOn ? '#10b981' : '#334155'}" stroke-width="1.6"/>
        <text x="552" y="262" class="svg-label-bold" fill="${mainOn ? '#34d399' : '#e2e8f0'}">${isStar ? `STAR START · Δ in ${left}s` : (isDelta ? 'DELTA FULL RUN (415V)' : 'STAR-DELTA READY')}</text>
        <text x="552" y="278" class="svg-label" fill="#94a3b8">${isStar ? 'KM1 + KM2 CLOSED' : (isDelta ? 'KM1 + KM3 CLOSED' : 'Press Start PB to begin')}</text>
      </svg>
    `;
  }

  function renderSdControlSvg(mainOn, isStar, isDelta, pct) {
    const s1 = mainOn && sd.traceStep >= 1;
    const s2 = mainOn && sd.traceStep >= 2;
    const s3 = mainOn && sd.traceStep >= 3;
    const starRun = isStar && s3;
    const deltaRun = isDelta && s2;
    return `
      <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
        <text x="44" y="24" class="svg-label-bold" fill="#f59e0b">L (+24V)</text>
        <text x="636" y="24" class="svg-label-bold" fill="#94a3b8">N (0V)</text>
        ${wire('M 44 34 L 44 265', s1 ? 'live' : 'standby')}
        ${wire('M 636 34 L 636 265', s2 ? 'live' : 'off')}

        <text x="20" y="72" class="svg-label">NW1</text>
        <text x="20" y="158" class="svg-label">NW2</text>
        <text x="20" y="242" class="svg-label">NW3</text>

        <!-- NW1: Stop -> Start || KM1 -> Timer T1 + KM1 Main Coil -->
        ${wire('M 44 68 L 90 68', s1 ? 'live' : 'standby')}
        ${drawPB(90, 68, 'Stop PB', 'NC', 'NC', sd.stopPr, s1)}
        ${wire('M 112 68 L 195 68', sd.stopPr ? 'off' : (s1 ? 'live' : 'standby'))}
        ${drawPB(195, 68, 'Start PB', s1 ? 'LATCHED' : 'NO', 'NO', sd.startPr || s1, s1)}
        ${wire('M 217 68 L 340 68', s1 ? 'live' : 'off')}

        <rect x="340" y="44" width="145" height="48" rx="8" fill="#111c32" stroke="${isStar && s2 ? '#10b981' : (isDelta ? '#10b981' : '#334155')}" stroke-width="2"/>
        <text x="412" y="61" class="svg-label-bold" fill="${s2 ? '#34d399' : '#94a3b8'}">TON T1 (${sd.elapsedSec.toFixed(1)}s / ${sd.presetSec}s)</text>
        <rect x="355" y="73" width="115" height="6" rx="3" fill="#1e293b"/>
        <rect x="355" y="73" width="${(1.15 * pct).toFixed(1)}" height="6" rx="3" fill="#10b981"/>

        ${wire('M 485 68 L 542 68', s2 ? 'live' : 'off')}
        ${s2 ? `<circle cx="560" cy="68" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="68" r="18" fill="#111c32" stroke="${s2 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="72" class="svg-label-bold" fill="${s2 ? '#34d399' : '#94a3b8'}">KM1</text>
        <text x="560" y="42" class="svg-label-bold">Main Coil</text>
        ${wire('M 578 68 L 636 68', s2 ? 'live' : 'off')}

        <!-- NW2: T1-NC -> KM3-NC Interlock -> KM2 STAR Coil (LIVE GREEN STEP 3!) -->
        ${wire('M 44 154 L 195 154', isStar && s2 ? 'live' : 'off')}
        <text x="204" y="132" class="svg-label-bold">T1-NC</text>
        <line x1="195" y1="140" x2="195" y2="168" stroke="${isStar && s2 ? '#34d399' : '#475569'}" stroke-width="3"/>
        <line x1="213" y1="140" x2="213" y2="168" stroke="${isStar && s2 ? '#34d399' : '#475569'}" stroke-width="3"/>
        ${!isDelta ? `<line x1="193" y1="166" x2="215" y2="142" stroke="${isStar && s2 ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}

        ${wire('M 213 154 L 385 154', starRun ? 'live' : 'off')}
        <text x="394" y="132" class="svg-label-bold">KM3-NC Interlock</text>
        <line x1="385" y1="140" x2="385" y2="168" stroke="${isDelta ? '#ef4444' : (starRun ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        <line x1="403" y1="140" x2="403" y2="168" stroke="${isDelta ? '#ef4444' : (starRun ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        ${!isDelta ? `<line x1="383" y1="166" x2="405" y2="142" stroke="${starRun ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}

        ${wire('M 403 154 L 542 154', starRun ? 'live' : 'off')}
        ${starRun ? `<circle cx="560" cy="154" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="154" r="18" fill="#111c32" stroke="${starRun ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="158" class="svg-label-bold" fill="${starRun ? '#34d399' : '#94a3b8'}">KM2</text>
        <text x="560" y="128" class="svg-label-bold">STAR Coil</text>
        ${wire('M 578 154 L 636 154', starRun ? 'live' : 'off')}

        <!-- NW3: T1-NO -> KM2-NC Interlock -> KM3 DELTA Coil -->
        ${wire('M 44 238 L 195 238', isDelta && s1 ? 'live' : 'off')}
        <text x="204" y="216" class="svg-label-bold">T1-NO</text>
        <line x1="195" y1="224" x2="195" y2="252" stroke="${isDelta && s1 ? '#34d399' : '#475569'}" stroke-width="3"/>
        <line x1="213" y1="224" x2="213" y2="252" stroke="${isDelta && s1 ? '#34d399' : '#475569'}" stroke-width="3"/>
        ${isDelta && s1 ? `<line x1="195" y1="238" x2="213" y2="238" stroke="#34d399" stroke-width="3"/>` : ''}

        ${wire('M 213 238 L 385 238', deltaRun ? 'live' : 'off')}
        <text x="394" y="216" class="svg-label-bold">KM2-NC Interlock</text>
        <line x1="385" y1="224" x2="385" y2="252" stroke="${isStar ? '#ef4444' : (deltaRun ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        <line x1="403" y1="224" x2="403" y2="252" stroke="${isStar ? '#ef4444' : (deltaRun ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        ${!isStar ? `<line x1="383" y1="250" x2="405" y2="226" stroke="${deltaRun ? '#34d399' : '#94a3b8'}" stroke-width="2.4"/>` : ''}

        ${wire('M 403 238 L 542 238', isDelta && s3 ? 'live' : 'off')}
        ${isDelta && s3 ? `<circle cx="560" cy="238" r="24" fill="rgba(16,185,129,0.2)"/>` : ''}
        <circle cx="560" cy="238" r="18" fill="#111c32" stroke="${isDelta && s3 ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="560" y="242" class="svg-label-bold" fill="${isDelta && s3 ? '#34d399' : '#94a3b8'}">KM3</text>
        <text x="560" y="212" class="svg-label-bold">DELTA Coil</text>
        ${wire('M 578 238 L 636 238', isDelta && s3 ? 'live' : 'off')}
      </svg>
    `;
  }

  function renderSd() {
    const isStar = sd.stage === 'STAR' && !sd.olrTripped;
    const isDelta = sd.stage === 'DELTA' && !sd.olrTripped;
    const mainOn = isStar || isDelta;
    const pct = Math.min(100, (sd.elapsedSec / sd.presetSec) * 100);
    const left = Math.max(0, sd.presetSec - sd.elapsedSec).toFixed(1);

    if (sEls.canvasTitle) {
      sEls.canvasTitle.textContent = sd.view === 'power'
        ? 'IEC Star-Delta Power Circuit — Main (KM1), Delta (KM3) & Star (KM2) Blades + 6-Terminal Motor'
        : 'Star-Delta Control Ladder — Automatic Timer T1 & Cross-Interlocked Coils';
    }

    sEls.svg.innerHTML = sd.view === 'power'
      ? renderSdPowerSvg(mainOn, isStar, isDelta, left)
      : renderSdControlSvg(mainOn, isStar, isDelta, pct);

    sEls.presetVal.textContent = `${sd.presetSec} s`;
    if (sd.olrTripped) {
      sEls.banner.className = 'status-banner fault'; sEls.statusText.textContent = 'OLR OVERLOAD TRIP — All 3 Contactors (KM1, KM2, KM3) dropped safely!';
      sEls.statusRight.textContent = 'FAULT: OLR'; sEls.canvasState.className = 'canvas-state is-fault'; sEls.canvasState.textContent = 'STARTER: TRIPPED';
      sEls.flowBox.className = 'flow-terminal fault'; sEls.flowBox.textContent = 'OVERLOAD TRIP: Reset OLR before restarting Star-Delta sequence.';
    } else if (isStar) {
      sEls.banner.className = 'status-banner running';
      sEls.statusText.textContent = `STAGE 1: STAR STARTING (KM1 + KM2 LIVE) — Reduced 33% inrush current! Switching to DELTA in ${left}s...`;
      sEls.statusRight.textContent = `STAR (Y) · ${left}s`;
      sEls.canvasState.className = 'canvas-state is-live'; sEls.canvasState.textContent = 'STAGE 1: STAR (KM1 + KM2 CLOSED · KM3 OPEN)';
      sEls.flowBox.className = 'flow-terminal';
      sEls.flowBox.textContent = `STAR MODE (LIVE): KM1 feeds U1-V1-W1, KM2 shorts U2-V2-W2 to Star Point (58% V) -> Auto-switching in ${left}s.`;
    } else if (isDelta) {
      sEls.banner.className = 'status-banner running';
      sEls.statusText.textContent = 'STAGE 2: DELTA RUNNING (KM1 + KM3) — Full 415V 100% torque & speed! KM2 Star blades OPEN.';
      sEls.statusRight.textContent = 'DELTA (Δ) · 100% FULL';
      sEls.canvasState.className = 'canvas-state is-live'; sEls.canvasState.textContent = 'STAGE 2: DELTA (KM1 + KM3 CLOSED · KM2 OPEN)';
      sEls.flowBox.className = 'flow-terminal';
      sEls.flowBox.textContent = 'DELTA MODE: KM2 Star opened -> KM3 Delta closed -> All 6 motor terminals energized at full 415V!';
    } else {
      sEls.banner.className = 'status-banner standby';
      sEls.statusText.textContent = 'STANDBY — Press Start PB to begin Star-Delta sequence.';
      sEls.statusRight.textContent = 'MODE: STOPPED';
      sEls.canvasState.className = 'canvas-state'; sEls.canvasState.textContent = 'STARTER: STANDBY';
      sEls.flowBox.className = 'flow-terminal standby';
      sEls.flowBox.textContent = 'READY: KM1, KM2 & KM3 contactors open.';
    }

    sEls.rotor.className = `motor-rotor ${isDelta ? 'running spin-cw' : (isStar ? 'running spin-cw' : (sd.olrTripped ? 'fault' : ''))}`;
    sEls.rotor.style.animationDuration = isStar ? '1.8s' : '0.8s';
    sEls.rotor.textContent = isStar ? 'Y' : (isDelta ? 'Δ' : 'Y/Δ');
    sEls.spec.textContent = isStar ? 'STAR START · 240V/Phase · 33% Current' : (isDelta ? 'DELTA RUN · 415V/Phase · 100% Full Power' : 'STOPPED · 0V · 0% Current');
    sEls.badge.className = `motor-badge ${mainOn ? 'run' : (sd.olrTripped ? 'fault' : '')}`;
    sEls.badge.textContent = isStar ? 'STAR' : (isDelta ? 'DELTA' : (sd.olrTripped ? 'TRIP' : 'STOP'));
  }

  sEls.viewTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sEls.viewTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      sd.view = tab.getAttribute('data-sd-view');
      renderSd();
    });
  });

  setInterval(() => {
    if (sd.stage === 'STAR' && !sd.olrTripped) {
      sd.elapsedSec += 0.1;
      if (sd.elapsedSec >= sd.presetSec) {
        sd.elapsedSec = sd.presetSec;
        sd.stage = 'DELTA';
        sd.traceStep = 1;
        setTimeout(() => { if (sd.stage === 'DELTA') { sd.traceStep = 2; renderSd(); } }, 220);
        setTimeout(() => { if (sd.stage === 'DELTA') { sd.traceStep = 3; renderSd(); } }, 460);
      }
      renderSd();
    }
  }, 100);

  sEls.btnStart.addEventListener('click', () => {
    sd.startPr = true; sEls.btnStart.classList.add('is-pressed');
    if (!sd.olrTripped && sd.stage === 'STOP') {
      sd.stage = 'STAR'; sd.elapsedSec = 0; sd.traceStep = 1;
      setTimeout(() => { if (sd.stage === 'STAR') { sd.traceStep = 2; renderSd(); } }, 280);
      setTimeout(() => { if (sd.stage === 'STAR') { sd.traceStep = 3; renderSd(); } }, 580);
    }
    renderSd();
    setTimeout(() => { sd.startPr = false; sEls.btnStart.classList.remove('is-pressed'); renderSd(); }, 340);
  });
  sEls.btnStop.addEventListener('click', () => {
    sd.stopPr = true; sEls.btnStop.classList.add('is-pressed'); sd.stage = 'STOP'; sd.elapsedSec = 0; sd.traceStep = 0; renderSd();
    setTimeout(() => { sd.stopPr = false; sEls.btnStop.classList.remove('is-pressed'); renderSd(); }, 340);
  });
  sEls.btnOlr.addEventListener('click', () => { sd.olrTripped = !sd.olrTripped; if (sd.olrTripped) { sd.stage = 'STOP'; sd.elapsedSec = 0; } renderSd(); });
  sEls.slider.addEventListener('input', (e) => { sd.presetSec = Number(e.target.value); if (sd.elapsedSec > sd.presetSec) sd.elapsedSec = 0; renderSd(); });
  sEls.btnReset.addEventListener('click', () => { sd.stage = 'STOP'; sd.olrTripped = false; sd.elapsedSec = 0; renderSd(); });
  renderSd();
})();
