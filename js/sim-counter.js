// ============================================================================
// MODULE 5: COUNTER CONTROL
// Slide 1: 8-Pin Digital Counter Base & 3-Wire Proximity Sensor Wiring Diagram
// Slide 2: Live Conveyor Counter (Start PB + Stop PB + Relay R1 + Photo-Sensor)
// ============================================================================
(function () {
  function wire(d, mode) {
    if (mode === 'live') {
      const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
      return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
    }
    if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
    if (mode === 'neutral') return `<path d="${d}" class="wire-neutral"/>`;
    if (mode === 'neutral-live') {
      const dly = -((Date.now() / 1000) % 2.8).toFixed(2);
      return `<path d="${d}" class="wire-neutral"/><path d="${d}" class="wire-neutral-flow" style="animation-delay:${dly}s"/>`;
    }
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
        <circle cx="${x}" cy="${y}" r="3" fill="${energized || pressed ? '#34d399' : '#94a3b8'}"/>
        <circle cx="${x + 24}" cy="${y}" r="3" fill="${isClosed && (energized || pressed) ? '#34d399' : '#64748b'}"/>
        <rect x="${x + 4}" y="${plungerY}" width="16" height="5" rx="2" fill="${capColor}"/>
        <line x1="${x + 12}" y1="${plungerY + 5}" x2="${x + 12}" y2="${barY}" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="2 2"/>
        <line x1="${x - 1}" y1="${barY}" x2="${x + 25}" y2="${barY}" stroke="${cColor}" stroke-width="3" stroke-linecap="round"/>
        ${pressed ? `<circle cx="${x + 12}" cy="${y}" r="14" fill="${capColor}" opacity="0.26"/>` : ''}
        <text x="${x + 12}" y="${y - 32}" class="svg-label-bold">${label}</text>
        <text x="${x + 12}" y="${y + 18}" class="svg-label" fill="${pressed ? capColor : '#94a3b8'}">${pressed ? 'PRESSED' : sub}</text>
      </g>
    `;
  }

  // ==========================================================================
  // SLIDE 1: 8-PIN DIGITAL COUNTER BASE & SENSOR CONNECTION DIAGRAM
  // ==========================================================================
  const cb = { cv: 0, pv: 3, pulsing: false };
  const bEls = {
    svg: document.getElementById('cntBaseSvg'),
    banner: document.getElementById('cntBaseBanner'),
    text: document.getElementById('cntBaseText'),
    right: document.getElementById('cntBaseRight'),
    state: document.getElementById('cntBaseCanvasState'),
    flow: document.getElementById('cntBaseFlow'),
    btnPulse: document.getElementById('btnCntBasePulse'),
    btnClr: document.getElementById('btnCntBaseClr'),
    btnReset: document.getElementById('cntBaseReset')
  };

  function renderCntBase() {
    const out = cb.cv >= cb.pv;
    const armTargetX = out ? 515 : 445;

    bEls.svg.innerHTML = `
      <svg viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg">
        <!-- Left: 3-Wire NPN Proximity Sensor -->
        <rect x="24" y="60" width="128" height="118" rx="10" fill="#111c32" stroke="${cb.pulsing ? '#10b981' : '#38bdf8'}" stroke-width="2"/>
        <text x="88" y="84" class="svg-label-bold" fill="#38bdf8">NPN SENSOR</text>
        <text x="88" y="100" class="svg-label">3-Wire Photo/Prox</text>
        <circle cx="88" cy="134" r="14" fill="${cb.pulsing ? '#10b981' : '#1e293b'}" stroke="#38bdf8" stroke-width="2"/>
        <text x="88" y="138" class="svg-label-bold" fill="${cb.pulsing ? '#0f172a' : '#94a3b8'}">${cb.pulsing ? 'HIT' : 'LED'}</text>

        <!-- Sensor Wires to Counter Pins 4 (+12V), 3 (CP), 1 (0V) -->
        ${wire('M 152 84 L 245 84', 'standby')}
        <text x="198" y="77" class="svg-label" fill="#fbbf24">Brown (+12V)</text>
        ${wire('M 152 118 L 245 118', cb.pulsing ? 'live' : 'neutral')}
        <text x="198" y="111" class="svg-label" fill="${cb.pulsing ? '#34d399' : '#38bdf8'}">Black (CP Pulse)</text>
        ${wire('M 152 152 L 245 152', 'neutral')}
        <text x="198" y="145" class="svg-label" fill="#38bdf8">Blue (0V GND)</text>

        <!-- Center: 8-Pin Counter Base Module -->
        <rect x="245" y="24" width="320" height="202" rx="14" fill="#0f172a" stroke="#334155" stroke-width="2"/>
        <text x="405" y="46" class="svg-label-bold" fill="#f8fafc">8-PIN PRESET COUNTER BASE</text>

        <!-- Digital Display inside Counter -->
        <rect x="335" y="58" width="140" height="48" rx="8" fill="#060b14" stroke="${out ? '#10b981' : '#38bdf8'}" stroke-width="1.8"/>
        <text x="405" y="79" class="svg-label-bold" fill="${out ? '#34d399' : '#f87171'}" style="font-size:15px">CV: 00${cb.cv}</text>
        <text x="405" y="96" class="svg-label" fill="#38bdf8">PV: 00${cb.pv}</text>

        <!-- Left Pins: 4 (+12V), 3 (CP), 1 (0V), 2 (220V L) -->
        <rect x="245" y="73" width="42" height="22" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="266" y="88" class="svg-label-bold" fill="#fbbf24">4 +12</text>

        <rect x="245" y="107" width="42" height="22" rx="4" fill="#1e293b" stroke="${cb.pulsing ? '#10b981' : '#38bdf8'}" stroke-width="1.5"/>
        <text x="266" y="122" class="svg-label-bold" fill="#38bdf8">3 CP</text>

        <rect x="245" y="141" width="42" height="22" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="266" y="156" class="svg-label-bold" fill="#38bdf8">1 0V</text>

        <rect x="245" y="186" width="46" height="22" rx="4" fill="#1e293b" stroke="#ef4444" stroke-width="1.5"/>
        <text x="268" y="201" class="svg-label-bold" fill="#f87171">2 (L)</text>

        <rect x="519" y="186" width="46" height="22" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="542" y="201" class="svg-label-bold" fill="#38bdf8">7 (N)</text>
        <text x="405" y="201" class="svg-label" fill="#94a3b8">220V AC POWER (PINS 2 &amp; 7)</text>

        <!-- Internal Output Relay Contacts (Pin 8 COM -> Pin 5 NC / Pin 6 NO) -->
        <rect x="430" y="114" width="32" height="20" rx="4" fill="#1e293b" stroke="${!out ? '#f59e0b' : '#475569'}" stroke-width="1.8"/>
        <text x="446" y="128" class="svg-label-bold" fill="${!out ? '#fbbf24' : '#94a3b8'}">5 NC</text>

        <rect x="500" y="114" width="32" height="20" rx="4" fill="#1e293b" stroke="${out ? '#10b981' : '#475569'}" stroke-width="1.8"/>
        <text x="516" y="128" class="svg-label-bold" fill="${out ? '#34d399' : '#94a3b8'}">6 NO</text>

        <line x1="480" y1="168" x2="${armTargetX}" y2="136" stroke="${out ? '#34d399' : '#f59e0b'}" stroke-width="3" stroke-linecap="round"/>
        <rect x="462" y="168" width="38" height="20" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
        <text x="481" y="182" class="svg-label-bold" fill="#38bdf8">8 COM</text>

        <!-- Output Load Lamp on Right -->
        ${wire('M 532 124 L 615 124', out ? 'live' : 'off')}
        <circle cx="632" cy="124" r="18" fill="${out ? '#10b981' : '#1e293b'}" stroke="${out ? '#6ee7b7' : '#475569'}" stroke-width="2"/>
        <text x="632" y="128" class="svg-label-bold" fill="${out ? '#0f172a' : '#94a3b8'}">OUT</text>
        <text x="632" y="156" class="svg-label" fill="${out ? '#34d399' : '#94a3b8'}">${out ? '8-6 ON' : '8-5 NC'}</text>
      </svg>
    `;

    bEls.right.textContent = `PV: ${cb.pv} · CV: ${cb.cv}`;
    if (out) {
      bEls.banner.className = 'status-banner running';
      bEls.text.textContent = `COUNT REACHED (CV=${cb.cv} == PV=${cb.pv}) — Output Relay switched COM (Pin 8) from NC (5) to NO (6)!`;
      bEls.state.className = 'canvas-state is-live';
      bEls.state.textContent = 'OUTPUT RELAY: NO CLOSED (8-6 ENERGIZED)';
      bEls.flow.className = 'flow-terminal';
      bEls.flow.textContent = 'PRESET REACHED: Sensor pulsed CP (Pin 3) 3 times -> Relay switched 8-6 ON to energize output load.';
    } else {
      bEls.banner.className = 'status-banner standby';
      bEls.textContent = `COUNTER BASE READY — Click Test Sensor Pulse (${cb.cv}/${cb.pv}) to watch CP Pin 3 count up & switch 8-6!`;
      bEls.state.className = 'canvas-state';
      bEls.state.textContent = 'OUTPUT RELAY: NC (8-5 CLOSED)';
      bEls.flow.className = 'flow-terminal standby';
      bEls.flow.textContent = `WIRING: Power (2,7) | Sensor (+12V:4, CP:3, 0V:1) | Output Relay (COM:8, NC:5, NO:6) | CV: ${cb.cv}/${cb.pv}`;
    }
  }

  bEls.btnPulse.addEventListener('click', () => {
    cb.pulsing = true;
    bEls.btnPulse.classList.add('is-pressed');
    if (cb.cv < cb.pv) cb.cv += 1;
    renderCntBase();
    setTimeout(() => { cb.pulsing = false; bEls.btnPulse.classList.remove('is-pressed'); renderCntBase(); }, 280);
  });
  bEls.btnClr.addEventListener('click', () => { cb.cv = 0; renderCntBase(); });
  bEls.btnReset.addEventListener('click', () => { cb.cv = 0; renderCntBase(); });
  renderCntBase();

  // ==========================================================================
  // SLIDE 2: CONVEYOR COUNTER + SENSOR + RELAY + START/STOP PB SIMULATION
  // ==========================================================================
  const cState = {
    relayOn: false, cv: 0, pv: 5, batches: 0, batchDone: false,
    timerEt: 0, timerPt: 2.0, autoRun: false, sensorFlash: false,
    startPr: false, stopPr: false
  };

  const cEls = {
    svg: document.getElementById('cntSvgContainer'),
    banner: document.getElementById('cntStatusBanner'),
    statusText: document.getElementById('cntStatusText'),
    statusRight: document.getElementById('cntStatusRight'),
    canvasState: document.getElementById('cntCanvasState'),
    flowBox: document.getElementById('cntFlowBox'),
    btnStart: document.getElementById('btnCntStart'),
    btnStop: document.getElementById('btnCntStop'),
    btnPulse: document.getElementById('btnCntPulse'),
    btnAuto: document.getElementById('btnCntAuto'),
    btnReset: document.getElementById('cntResetBtn'),
    slider: document.getElementById('cntPresetSlider'),
    presetVal: document.getElementById('cntPresetVal'),
    boxIcon: document.getElementById('cntBoxIcon'),
    spec: document.getElementById('cntSpec'),
    badge: document.getElementById('cntBadge')
  };

  function renderCounter() {
    const run = cState.relayOn && !cState.stopPr;
    const pct = Math.min(100, (cState.cv / cState.pv) * 100);

    let boxesSvg = '';
    for (let i = 0; i < cState.cv; i++) {
      const bx = 95 + i * 38;
      if (bx < 455) {
        boxesSvg += `<rect x="${bx}" y="182" width="28" height="24" rx="4" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
                     <text x="${bx + 14}" y="198" class="svg-label-bold" fill="#0f172a">${i + 1}</text>`;
      }
    }

    cEls.svg.innerHTML = `
      <svg viewBox="0 0 680 245" xmlns="http://www.w3.org/2000/svg">
        <text x="42" y="22" class="svg-label-bold" fill="#f59e0b">+24V</text>
        <text x="638" y="22" class="svg-label-bold" fill="#94a3b8">0V</text>
        ${wire('M 42 30 L 42 152', run ? 'live' : 'standby')}
        ${wire('M 638 30 L 638 152', run ? 'live' : 'off')}

        <!-- Rung 1: Stop PB -> Start PB || R1 Latch -> Relay R1 -->
        ${wire('M 42 62 L 90 62', run ? 'live' : 'standby')}
        ${drawPB(90, 62, 'Stop PB', 'NC', 'NC', cState.stopPr, run)}
        ${wire('M 114 62 L 185 62', cState.stopPr ? 'off' : (run ? 'live' : 'standby'))}
        ${drawPB(185, 62, 'Start PB', run ? 'R1 ON' : 'NO', 'NO', cState.startPr || run, run)}
        ${wire('M 209 62 L 535 62', run ? 'live' : 'off')}
        <circle cx="552" cy="62" r="16" fill="#111c32" stroke="${run ? '#34d399' : '#475569'}" stroke-width="2.5"/>
        <text x="552" y="66" class="svg-label-bold" fill="${run ? '#34d399' : '#94a3b8'}">R1</text>
        ${wire('M 568 62 L 638 62', run ? 'live' : 'off')}

        <!-- Rung 2: R1-NO -> Sensor I0.2 -> CTU Counter C1 -->
        ${wire('M 42 126 L 160 126', run ? (cState.sensorFlash ? 'live' : 'standby') : 'off')}
        <line x1="160" y1="114" x2="160" y2="138" stroke="${cState.sensorFlash ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="176" y1="114" x2="176" y2="138" stroke="${cState.sensorFlash ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${cState.sensorFlash ? `<line x1="160" y1="126" x2="176" y2="126" stroke="#34d399" stroke-width="3"/>` : ''}
        <text x="168" y="106" class="svg-label-bold">Sensor</text>
        ${wire('M 176 126 L 265 126', cState.sensorFlash ? 'live' : 'off')}

        <rect x="265" y="98" width="215" height="54" rx="10" fill="#111c32" stroke="${cState.batchDone ? '#10b981' : (run ? '#38bdf8' : '#334155')}" stroke-width="2"/>
        <text x="372" y="116" class="svg-label-bold" fill="#38bdf8">COUNTER C1 (CV: ${cState.cv} / PV: ${cState.pv})</text>
        <rect x="285" y="128" width="175" height="7" rx="3.5" fill="#1e293b"/>
        <rect x="285" y="128" width="${(1.75 * pct).toFixed(1)}" height="7" rx="3.5" fill="${cState.batchDone ? '#10b981' : '#38bdf8'}"/>
        ${wire('M 480 126 L 638 126', cState.batchDone ? 'live' : 'off')}

        <!-- Visual Conveyor Belt -->
        <rect x="75" y="210" width="530" height="16" rx="8" fill="#1e293b" stroke="${run ? '#34d399' : '#475569'}" stroke-width="1.5"/>
        <circle cx="90" cy="218" r="5" fill="${run ? '#34d399' : '#94a3b8'}"/>
        <circle cx="590" cy="218" r="5" fill="${run ? '#34d399' : '#94a3b8'}"/>
        ${boxesSvg}

        <line x1="85" y1="160" x2="85" y2="208" stroke="${cState.sensorFlash ? '#34d399' : '#ef4444'}" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="85" y="154" class="svg-label" fill="${cState.sensorFlash ? '#34d399' : '#f87171'}">SENSOR</text>

        <rect x="485" y="166" width="105" height="38" rx="8" fill="${cState.batchDone ? 'rgba(16,185,129,0.22)' : '#111c32'}" stroke="${cState.batchDone ? '#34d399' : '#475569'}" stroke-width="2"/>
        <text x="537" y="189" class="svg-label-bold" fill="${cState.batchDone ? '#34d399' : '#94a3b8'}">${cState.batchDone ? 'BATCH DONE!' : (run ? 'CONVEYOR ON' : 'STOPPED')}</text>
      </svg>
    `;

    cEls.presetVal.textContent = `${cState.pv} boxes`;
    cEls.statusRight.textContent = `CV: ${cState.cv} / PV: ${cState.pv}`;
    cEls.boxIcon.textContent = `${cState.cv}/${cState.pv}`;
    cEls.boxIcon.className = `motor-rotor ${run ? 'running' : ''}`;
    cEls.spec.textContent = `${!run ? 'STOPPED' : (cState.batchDone ? 'BATCH COMPLETE · RESETTING' : 'CONVEYOR RUNNING')} · Batches: ${cState.batches}`;
    cEls.badge.className = `motor-badge ${run ? 'run' : ''}`;
    cEls.badge.textContent = !run ? 'STOP' : (cState.batchDone ? 'DONE' : 'RUN');

    if (!run) {
      cEls.banner.className = 'status-banner standby';
      cEls.statusText.textContent = 'SYSTEM STOPPED — Press Start PB to latch Relay R1 and energize Conveyor + Counter!';
      cEls.canvasState.className = 'canvas-state';
      cEls.canvasState.textContent = `CONVEYOR: STOPPED (${cState.cv} / ${cState.pv})`;
      cEls.flowBox.className = 'flow-terminal standby';
      cEls.flowBox.textContent = 'READY: Press Start PB (NO) to latch Relay R1, then trigger Photo-Sensor or Auto Feed.';
    } else if (cState.batchDone) {
      cEls.banner.className = 'status-banner running';
      cEls.statusText.textContent = `BATCH COMPLETE (${cState.pv} boxes) — Counter Output tripped & auto-resetting for next batch!`;
      cEls.canvasState.className = 'canvas-state is-live';
      cEls.canvasState.textContent = 'C1.DN: TRUE · SEALING BATCH';
      cEls.flowBox.className = 'flow-terminal';
      cEls.flowBox.textContent = `LIVE LOGIC: Relay R1 ON -> Counter reached PV (${cState.pv}) -> Output triggered -> Auto-resetting CV to 0.`;
    } else {
      cEls.banner.className = 'status-banner running';
      cEls.statusText.textContent = `RELAY R1 LATCHED — Conveyor Running! Trigger Sensor or enable Auto Feed (${cState.cv}/${cState.pv}).`;
      cEls.canvasState.className = 'canvas-state is-live';
      cEls.canvasState.textContent = `CONVEYOR: RUNNING (${cState.cv} / ${cState.pv})`;
      cEls.flowBox.className = 'flow-terminal';
      cEls.flowBox.textContent = `LIVE FLOW: Start PB latched R1 -> Conveyor running -> Sensor counting into C1 (CV=${cState.cv}, PV=${cState.pv}).`;
    }

    cEls.btnAuto.textContent = `▶ Auto Feed: ${cState.autoRun ? 'ON' : 'OFF'}`;
    cEls.btnAuto.className = `ctrl-btn btn-amber ${cState.autoRun ? 'active' : ''}`;
  }

  function triggerBox() {
    if (!cState.relayOn || cState.batchDone) return;
    cState.sensorFlash = true;
    cState.cv += 1;
    if (cState.cv >= cState.pv) { cState.batchDone = true; cState.timerEt = 0; }
    renderCounter();
    setTimeout(() => { cState.sensorFlash = false; renderCounter(); }, 220);
  }

  let autoPulseAccum = 0;
  setInterval(() => {
    if (!cState.relayOn) return;
    if (cState.batchDone) {
      cState.timerEt += 0.1;
      if (cState.timerEt >= cState.timerPt) {
        cState.batchDone = false; cState.cv = 0; cState.timerEt = 0; cState.batches += 1;
      }
      renderCounter();
    } else if (cState.autoRun) {
      autoPulseAccum += 0.1;
      if (autoPulseAccum >= 0.85) { autoPulseAccum = 0; triggerBox(); }
    }
  }, 100);

  cEls.btnStart.addEventListener('click', () => {
    cState.startPr = true; cState.relayOn = true;
    cEls.btnStart.classList.add('is-pressed');
    renderCounter();
    setTimeout(() => { cState.startPr = false; cEls.btnStart.classList.remove('is-pressed'); renderCounter(); }, 320);
  });
  cEls.btnStop.addEventListener('click', () => {
    cState.stopPr = true; cState.relayOn = false; cState.autoRun = false;
    cEls.btnStop.classList.add('is-pressed');
    renderCounter();
    setTimeout(() => { cState.stopPr = false; cEls.btnStop.classList.remove('is-pressed'); renderCounter(); }, 320);
  });
  cEls.btnPulse.addEventListener('click', triggerBox);
  cEls.btnAuto.addEventListener('click', () => {
    if (!cState.relayOn) cState.relayOn = true;
    cState.autoRun = !cState.autoRun; autoPulseAccum = 0; renderCounter();
  });
  cEls.slider.addEventListener('input', (e) => { cState.pv = Number(e.target.value); if (cState.cv >= cState.pv) cState.cv = 0; renderCounter(); });
  cEls.btnReset.addEventListener('click', () => { cState.relayOn = false; cState.cv = 0; cState.batches = 0; cState.batchDone = false; cState.autoRun = false; renderCounter(); });

  renderCounter();
})();

