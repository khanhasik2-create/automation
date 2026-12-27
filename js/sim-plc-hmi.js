// ============================================================================
// MODULE 07: SIEMENS S7-1200 LAD + HMI SCADA PROJECTS (ALL 3 UNIFIED)
// Project 01: Conveyor Box Counter PLC + HMI (Full 4 Networks: NW1–NW4)
// Project 02: Single-Line (1-Side) Traffic Light PLC + HMI (Full 4 Networks)
// Project 03: Water Tank Level Control PLC + HMI (Full 3 Networks)
// ============================================================================
(function () {
  function ladWire(x1, y1, x2, y2, isTrue) {
    if (isTrue) {
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#10b981" stroke-width="2.6" filter="drop-shadow(0 0 4px rgba(16,185,129,0.7))"/>`;
    }
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#475569" stroke-width="2" stroke-dasharray="5 4"/>`;
  }

  function ladContact(x, y, name, addr, isNC, isClosed, powerIn) {
    const energized = powerIn && isClosed;
    const c = energized ? '#34d399' : (powerIn ? '#60a5fa' : '#475569');
    return `
      <g>
        <line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}" stroke="${c}" stroke-width="2.6"/>
        <line x1="${x + 14}" y1="${y - 9}" x2="${x + 14}" y2="${y + 9}" stroke="${c}" stroke-width="2.6"/>
        ${isNC ? `<line x1="${x - 2}" y1="${y + 8}" x2="${x + 16}" y2="${y - 8}" stroke="${c}" stroke-width="2.2"/>` : ''}
        <text x="${x + 7}" y="${y - 14}" class="svg-label-bold" style="font-size:9.5px" fill="${energized ? '#34d399' : '#e2e8f0'}">${name}</text>
        <text x="${x + 7}" y="${y + 20}" class="svg-label" style="font-size:8.8px" fill="#64748b">${addr}</text>
      </g>
    `;
  }

  function ladCoil(x, y, name, addr, isOn) {
    const c = isOn ? '#34d399' : '#475569';
    return `
      <g>
        <path d="M ${x} ${y - 9} A 9 9 0 0 0 ${x} ${y + 9}" fill="none" stroke="${c}" stroke-width="2.6"/>
        <path d="M ${x + 16} ${y - 9} A 9 9 0 0 1 ${x + 16} ${y + 9}" fill="none" stroke="${c}" stroke-width="2.6"/>
        ${isOn ? `<circle cx="${x + 8}" cy="${y}" r="13" fill="rgba(16,185,129,0.2)"/>` : ''}
        <text x="${x + 8}" y="${y - 14}" class="svg-label-bold" style="font-size:9.5px" fill="${isOn ? '#34d399' : '#e2e8f0'}">${name}</text>
        <text x="${x + 8}" y="${y + 20}" class="svg-label" style="font-size:8.8px" fill="#64748b">${addr}</text>
      </g>
    `;
  }

  // ==========================================================================
  // PROJECT 01: S7-1200 CONVEYOR BOX COUNTER PLC + HMI (FULL 4 NETWORKS)
  // ==========================================================================
  const conv = {
    run: false, cv: 0, pv: 5,
    sensorOn: false, prevSensor: false,
    startPulse: false, stopPressed: false, resetPulse: false, clk1Hz: false,
    beltOffset: 0,
    boxes: [{ x: 35, id: 1, counted: false }],
    nextId: 2
  };

  const cEls = {
    hmiSvg: document.getElementById('s7ConvHmiSvg'),
    ladSvg: document.getElementById('s7ConvLadSvg'),
    countChip: document.getElementById('s7ConvCountChip'),
    beltChip: document.getElementById('s7ConvBeltChip'),
    btnStart: document.getElementById('btnS7ConvStart'),
    btnStop: document.getElementById('btnS7ConvStop'),
    btnReset: document.getElementById('btnS7ConvReset'),
    tagI00: document.getElementById('tagI00'),
    tagI01: document.getElementById('tagI01'),
    tagI02: document.getElementById('tagI02'),
    tagI03: document.getElementById('tagI03'),
    tagQ00: document.getElementById('tagQ00'),
    tagQ01: document.getElementById('tagQ01'),
    tagM100: document.getElementById('tagM100'),
    tagM101: document.getElementById('tagM101'),
    tagM05: document.getElementById('tagM05'),
    tagCountVal: document.getElementById('tagCountVal'),
    segBar: document.getElementById('s7ConvSegBar')
  };

  if (cEls.hmiSvg) {
    function renderConv() {
      const batchFull = conv.cv >= conv.pv;
      const beltOn = conv.run && !batchFull;
      const lampOn = batchFull && conv.clk1Hz;
      const stopOk = !conv.stopPressed;

      cEls.countChip.innerHTML = `COUNT <strong>${conv.cv} / ${conv.pv}</strong>`;
      cEls.countChip.className = `s7-chip ${batchFull ? 'on' : ''}`;
      cEls.beltChip.innerHTML = `BELT <strong>${beltOn ? 'RUN' : 'OFF'}</strong>`;
      cEls.beltChip.className = `s7-chip ${beltOn ? 'on' : (batchFull ? 'fault' : '')}`;

      cEls.tagI00.className = `s7-dot ${conv.startPulse ? 'on-green' : ''}`;
      cEls.tagI01.className = `s7-dot ${stopOk ? 'on-green' : ''}`;
      cEls.tagI02.className = `s7-dot ${conv.sensorOn ? 'on-cyan' : ''}`;
      cEls.tagI03.className = `s7-dot ${conv.resetPulse ? 'on-cyan' : ''}`;
      cEls.tagQ00.className = `s7-dot ${beltOn ? 'on-green' : ''}`;
      cEls.tagQ01.className = `s7-dot ${lampOn ? 'on-red' : ''}`;
      cEls.tagM100.className = `s7-dot ${conv.run ? 'on-green' : ''}`;
      cEls.tagM101.className = `s7-dot ${batchFull ? 'on-green' : ''}`;
      cEls.tagM05.className = `s7-dot ${conv.clk1Hz ? 'on-amber' : ''}`;
      cEls.tagCountVal.textContent = `${conv.cv} / ${conv.pv}`;

      cEls.segBar.querySelectorAll('.s7-seg').forEach((s, i) => s.classList.toggle('filled', i < conv.cv));

      const boxesSvg = conv.boxes.map(b => `
        <g transform="translate(${b.x.toFixed(1)}, 104)">
          <rect x="0" y="0" width="38" height="32" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/>
          <rect x="14" y="0" width="10" height="32" fill="#b45309" opacity="0.5"/>
          <rect x="4" y="8" width="12" height="12" rx="2" fill="#fef3c7"/>
          <text x="10" y="17" class="svg-label-bold" fill="#0f172a" style="font-size:9px">${b.id}</text>
        </g>
      `).join('');

      let slotsSvg = '';
      for (let i = 0; i < conv.pv; i++) {
        const filled = i < conv.cv;
        slotsSvg += `<rect x="${70 + i * 30}" y="182" width="22" height="18" rx="3" fill="${filled ? '#d97706' : '#111c32'}" stroke="${filled ? '#fde68a' : '#334155'}" stroke-width="1.3"/>`;
      }

      cEls.hmiSvg.innerHTML = `
        <svg viewBox="0 0 430 212" xmlns="http://www.w3.org/2000/svg">
          <rect x="295" y="34" width="10" height="142" fill="#475569"/>
          <rect x="225" y="34" width="76" height="8" rx="3" fill="#475569"/>
          ${lampOn ? `<circle cx="300" cy="24" r="18" fill="rgba(239,68,68,0.4)"/>` : ''}
          <path d="M 292 34 L 292 22 A 8 8 0 0 1 308 22 L 308 34 Z" fill="${lampOn ? '#ef4444' : '#3b1518'}" stroke="${lampOn ? '#fca5a5' : '#64748b'}" stroke-width="1.5"/>
          ${batchFull ? `<text x="346" y="24" class="svg-label-bold" fill="${lampOn ? '#f87171' : '#991b1b'}" style="font-size:9.5px">BATCH FULL</text>` : ''}
          <rect x="226" y="42" width="24" height="24" rx="5" fill="#1e293b" stroke="${conv.sensorOn ? '#38bdf8' : '#64748b'}" stroke-width="1.8"/>
          <circle cx="238" cy="54" r="5" fill="${conv.sensorOn ? '#10b981' : '#334155'}"/>
          <rect x="132" y="42" width="84" height="24" rx="5" fill="#060b14" stroke="#334155" stroke-width="1.2"/>
          <text x="174" y="53" class="svg-label" fill="#94a3b8" style="font-size:8.5px">SENSOR %I0.2</text>
          <text x="174" y="63" class="svg-label-bold" fill="${conv.sensorOn ? '#34d399' : '#64748b'}" style="font-size:9px">${conv.sensorOn ? 'DETECTED (1)' : 'CLEAR (0)'}</text>
          <line x1="238" y1="66" x2="238" y2="${conv.sensorOn ? 104 : 136}" stroke="${conv.sensorOn ? '#34d399' : '#ef4444'}" stroke-width="2" stroke-dasharray="${conv.sensorOn ? 'none' : '4 2'}"/>
          <rect x="14" y="136" width="388" height="14" rx="7" fill="#1e293b" stroke="${beltOn ? '#34d399' : '#475569'}" stroke-width="1.6"/>
          <line x1="26" y1="143" x2="390" y2="143" stroke="${beltOn ? '#6ee7b7' : '#334155'}" stroke-width="2" stroke-dasharray="10 10" stroke-dashoffset="${(-conv.beltOffset).toFixed(1)}"/>
          <circle cx="24" cy="143" r="6" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="392" cy="143" r="6" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
          <rect x="65" y="150" width="8" height="26" fill="#334155"/>
          <rect x="335" y="150" width="8" height="26" fill="#334155"/>
          <rect x="14" y="154" width="44" height="24" rx="5" fill="${beltOn ? '#2563eb' : '#1e3a5f'}" stroke="${beltOn ? '#60a5fa' : '#475569'}" stroke-width="1.5"/>
          <text x="36" y="169" class="svg-label-bold" fill="#e2e8f0" style="font-size:8.5px">M1</text>
          ${boxesSvg}
          <text x="36" y="195" class="svg-label-bold" fill="#94a3b8" style="font-size:9.5px">BATCH</text>
          ${slotsSvg}
          <text x="272" y="195" class="svg-label-bold" fill="${batchFull ? '#facc15' : '#64748b'}" style="font-size:10px">${batchFull ? 'FULL! PRESS RESET' : `${conv.cv} / ${conv.pv} PACKED`}</text>
        </svg>
      `;

      // FULL 4-NETWORK ZERO-OVERLAP LADDER (viewBox 0 0 760 405)
      cEls.ladSvg.innerHTML = `
        <svg viewBox="0 0 760 405" xmlns="http://www.w3.org/2000/svg">
          <!-- Network 1: Start / Stop Master Latch (Height 108px) -->
          <rect x="4" y="4" width="752" height="106" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="21" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 1: Start / Stop Master Run Latch (%M10.0)</text>
          <line x1="18" y1="30" x2="18" y2="100" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 52, 140, 52, true)}
          ${ladContact(140, 52, 'START', '%I0.0', false, conv.startPulse, true)}
          ${ladWire(154, 52, 370, 52, conv.startPulse || conv.run)}
          <!-- Parallel Latch Branch RUN %M10.0 -->
          ${ladWire(95, 52, 95, 88, true)}
          ${ladWire(95, 88, 140, 88, true)}
          ${ladContact(140, 88, 'RUN', '%M10.0', false, conv.run, true)}
          ${ladWire(154, 88, 215, 88, conv.run)}
          ${ladWire(215, 88, 215, 52, conv.run)}

          ${ladContact(370, 52, 'STOP_OK', '%I0.1', false, stopOk, conv.startPulse || conv.run)}
          ${ladWire(384, 52, 610, 52, conv.run)}
          ${ladCoil(610, 52, 'RUN', '%M10.0', conv.run)}
          ${ladWire(626, 52, 742, 52, conv.run)}

          <!-- Network 2: Belt Motor (Height 74px) -->
          <rect x="4" y="118" width="752" height="74" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="135" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 2: Belt Motor (runs unless batch is full)</text>
          <line x1="18" y1="144" x2="18" y2="184" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 166, 165, 166, true)}
          ${ladContact(165, 166, 'RUN', '%M10.0', false, conv.run, true)}
          ${ladWire(179, 166, 385, 166, conv.run)}
          ${ladContact(385, 166, 'BATCH_FULL', '%M10.1', true, !batchFull, conv.run)}
          ${ladWire(399, 166, 610, 166, beltOn)}
          ${ladCoil(610, 166, 'BELT', '%Q0.0', beltOn)}
          ${ladWire(626, 166, 742, 166, beltOn)}

          <!-- Network 3: CTU Box Counter (Height 120px) -->
          <rect x="4" y="200" width="752" height="120" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="217" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 3: Count Up Counter (CTU %DB1, PV = 5)</text>
          <line x1="18" y1="226" x2="18" y2="312" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 254, 140, 254, true)}
          ${ladContact(140, 254, 'SENSOR', '%I0.2', false, conv.sensorOn, true)}
          ${ladWire(154, 254, 315, 254, conv.sensorOn)}

          ${ladWire(18, 294, 140, 294, true)}
          ${ladContact(140, 294, 'RESET', '%I0.3', false, conv.resetPulse, true)}
          ${ladWire(154, 294, 315, 294, conv.resetPulse)}

          <rect x="315" y="230" width="155" height="82" rx="6" fill="#0d1c33" stroke="${batchFull ? '#10b981' : '#38bdf8'}" stroke-width="2"/>
          <text x="392" y="246" class="svg-label-bold" fill="#38bdf8" style="font-size:11px">CTU</text>
          <text x="392" y="258" class="svg-label" fill="#94a3b8" style="font-size:8.8px">%DB1</text>
          <text x="327" y="258" class="svg-label" style="text-anchor:start;font-size:9.5px" fill="#e2e8f0">CU</text>
          <text x="327" y="298" class="svg-label" style="text-anchor:start;font-size:9.5px" fill="#e2e8f0">R</text>
          <text x="327" y="308" class="svg-label" style="text-anchor:start;font-size:9px" fill="#fbbf24">PV: ${conv.pv}</text>
          <text x="458" y="258" class="svg-label" style="text-anchor:end;font-size:9.5px" fill="${batchFull ? '#34d399' : '#e2e8f0'}">Q</text>
          <text x="458" y="306" class="svg-label-bold" style="text-anchor:end;font-size:10.5px" fill="${batchFull ? '#34d399' : '#38bdf8'}">CV: ${conv.cv}</text>

          ${ladWire(470, 254, 610, 254, batchFull)}
          ${ladCoil(610, 254, 'BATCH_FULL', '%M10.1', batchFull)}
          ${ladWire(626, 254, 742, 254, batchFull)}

          <!-- Network 4: 1Hz Flashing Lamp (Height 74px) -->
          <rect x="4" y="328" width="752" height="74" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="345" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 4: Batch-Full Alarm Beacon (flashing 1 Hz)</text>
          <line x1="18" y1="354" x2="18" y2="394" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 376, 165, 376, true)}
          ${ladContact(165, 376, 'BATCH_FULL', '%M10.1', false, batchFull, true)}
          ${ladWire(179, 376, 385, 376, batchFull)}
          ${ladContact(385, 376, 'CLK_1HZ', '%M0.5', false, conv.clk1Hz, batchFull)}
          ${ladWire(399, 376, 610, 376, lampOn)}
          ${ladCoil(610, 376, 'LAMP', '%Q0.1', lampOn)}
          ${ladWire(626, 376, 742, 376, lampOn)}
        </svg>
      `;
    }

    setInterval(() => { conv.clk1Hz = !conv.clk1Hz; renderConv(); }, 500);
    setInterval(() => {
      const batchFull = conv.cv >= conv.pv;
      if (!conv.run || batchFull) return;
      conv.beltOffset = (conv.beltOffset + 2.4) % 20;
      conv.boxes.forEach(b => { b.x += 2.4; });
      const leftMost = conv.boxes.reduce((min, b) => Math.min(min, b.x), 999);
      if (leftMost > 125 && conv.boxes.length < 4) conv.boxes.push({ x: -30, id: conv.nextId++, counted: false });
      conv.boxes = conv.boxes.filter(b => b.x < 420);
      const hitBox = conv.boxes.find(b => b.x <= 238 && (b.x + 38) >= 238);
      conv.sensorOn = Boolean(hitBox);
      if (conv.sensorOn && !conv.prevSensor && hitBox && !hitBox.counted) {
        hitBox.counted = true;
        conv.cv = Math.min(conv.pv, conv.cv + 1);
      }
      conv.prevSensor = conv.sensorOn;
      renderConv();
    }, 35);

    cEls.btnStart.addEventListener('click', () => { conv.run = true; conv.startPulse = true; renderConv(); setTimeout(() => { conv.startPulse = false; renderConv(); }, 260); });
    cEls.btnStop.addEventListener('click', () => { conv.run = false; conv.stopPressed = true; renderConv(); setTimeout(() => { conv.stopPressed = false; renderConv(); }, 260); });
    cEls.btnReset.addEventListener('click', () => { conv.cv = 0; conv.resetPulse = true; conv.boxes = [{ x: 35, id: 1, counted: false }]; conv.nextId = 2; conv.sensorOn = false; conv.prevSensor = false; renderConv(); setTimeout(() => { conv.resetPulse = false; renderConv(); }, 300); });
    renderConv();
  }

  // ==========================================================================
  // PROJECT 02: S7-1200 SINGLE-LINE (1-SIDE) TRAFFIC LIGHT PLC + HMI (FULL 4 NETWORKS)
  // ==========================================================================
  const tf = {
    sysRun: false, night: false, startPulse: false, stopPressed: false,
    phase: 'RED', // 'RED' (5s) -> 'GREEN' (5s) -> 'YELLOW' (2s)
    elapsed: 0, blink: false,
    carX: 30
  };

  const tEls = {
    hmiSvg: document.getElementById('s7TfHmiSvg'),
    ladSvg: document.getElementById('s7TfLadSvg'),
    phaseChip: document.getElementById('s7TfPhaseChip'),
    timerChip: document.getElementById('s7TfTimerChip'),
    btnStart: document.getElementById('btnS7TfStart'),
    btnNight: document.getElementById('btnS7TfNight'),
    btnStop: document.getElementById('btnS7TfStop'),
    tagI00: document.getElementById('tfTagI00'),
    tagI01: document.getElementById('tfTagI01'),
    tagI02: document.getElementById('tfTagI02'),
    tagQ00: document.getElementById('tfTagQ00'),
    tagQ01: document.getElementById('tfTagQ01'),
    tagQ02: document.getElementById('tfTagQ02'),
    tagM200: document.getElementById('tfTagM200'),
    tagT1: document.getElementById('tfTagT1'),
    tagT2: document.getElementById('tfTagT2'),
    tagT3: document.getElementById('tfTagT3')
  };

  if (tEls.hmiSvg) {
    function renderTraffic() {
      const stopOk = !tf.stopPressed;
      const isRed = tf.sysRun && !tf.night && tf.phase === 'RED';
      const isGreen = tf.sysRun && !tf.night && tf.phase === 'GREEN';
      const isYellow = (tf.sysRun && !tf.night && tf.phase === 'YELLOW') || (tf.night && tf.blink);
      const dur = tf.phase === 'YELLOW' ? 2.0 : 5.0;
      const left = Math.max(0, dur - tf.elapsed).toFixed(1);

      tEls.phaseChip.innerHTML = `SIGNAL <strong>${tf.night ? 'NIGHT BLINK' : (tf.sysRun ? tf.phase : 'STOPPED')}</strong>`;
      tEls.phaseChip.className = `s7-chip ${isGreen ? 'on' : (isRed ? 'fault' : '')}`;
      tEls.timerChip.innerHTML = `TIMER <strong>${tf.sysRun && !tf.night ? left + 's left' : '--'}</strong>`;

      tEls.tagI00.className = `s7-dot ${tf.startPulse ? 'on-green' : ''}`;
      tEls.tagI01.className = `s7-dot ${stopOk ? 'on-green' : ''}`;
      tEls.tagI02.className = `s7-dot ${tf.night ? 'on-amber' : ''}`;
      tEls.tagQ00.className = `s7-dot ${isRed ? 'on-red' : ''}`;
      tEls.tagQ01.className = `s7-dot ${isYellow ? 'on-amber' : ''}`;
      tEls.tagQ02.className = `s7-dot ${isGreen ? 'on-green' : ''}`;
      tEls.tagM200.className = `s7-dot ${tf.sysRun ? 'on-green' : ''}`;
      tEls.tagT1.className = `s7-dot ${isRed ? 'on-red' : ''}`;
      tEls.tagT2.className = `s7-dot ${isGreen ? 'on-green' : ''}`;
      tEls.tagT3.className = `s7-dot ${isYellow && !tf.night ? 'on-amber' : ''}`;

      // 1-Side Clean Road HMI + Glowing Traffic Signal Pole + Moving Car
      tEls.hmiSvg.innerHTML = `
        <svg viewBox="0 0 430 210" xmlns="http://www.w3.org/2000/svg">
          <!-- Sky & Background -->
          <rect x="0" y="0" width="430" height="210" rx="8" fill="#07111f"/>
          <!-- 1-Way Road -->
          <rect x="0" y="128" width="430" height="66" fill="#1e293b"/>
          <line x1="0" y1="128" x2="430" y2="128" stroke="#475569" stroke-width="2"/>
          <line x1="0" y1="194" x2="430" y2="194" stroke="#475569" stroke-width="2"/>
          <line x1="0" y1="161" x2="430" y2="161" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="14 10" opacity="0.65"/>

          <!-- Stop Line & Zebra Crosswalk -->
          <line x1="252" y1="128" x2="252" y2="194" stroke="#e2e8f0" stroke-width="3.5"/>
          <rect x="264" y="134" width="22" height="8" rx="1" fill="#cbd5e1" opacity="0.75"/>
          <rect x="264" y="149" width="22" height="8" rx="1" fill="#cbd5e1" opacity="0.75"/>
          <rect x="264" y="164" width="22" height="8" rx="1" fill="#cbd5e1" opacity="0.75"/>
          <rect x="264" y="179" width="22" height="8" rx="1" fill="#cbd5e1" opacity="0.75"/>

          <!-- Single-Side Traffic Light Pole -->
          <rect x="298" y="20" width="52" height="102" rx="12" fill="#060b14" stroke="#475569" stroke-width="2"/>
          <rect x="320" y="122" width="8" height="22" fill="#475569"/>
          <!-- Red Lamp -->
          ${isRed ? `<circle cx="324" cy="40" r="18" fill="rgba(239,68,68,0.4)"/>` : ''}
          <circle cx="324" cy="40" r="12" fill="${isRed ? '#ef4444' : '#2a1215'}" stroke="${isRed ? '#fca5a5' : '#475569'}" stroke-width="1.6"/>
          ${isRed ? `<text x="324" y="44" class="svg-label-bold" fill="#fff" style="font-size:9px">${Math.ceil(dur - tf.elapsed)}</text>` : ''}
          <!-- Yellow Lamp -->
          ${isYellow ? `<circle cx="324" cy="71" r="18" fill="rgba(245,158,11,0.42)"/>` : ''}
          <circle cx="324" cy="71" r="12" fill="${isYellow ? '#f59e0b' : '#2a200d'}" stroke="${isYellow ? '#fde68a' : '#475569'}" stroke-width="1.6"/>
          ${isYellow && !tf.night ? `<text x="324" y="75" class="svg-label-bold" fill="#0f172a" style="font-size:9px">${Math.ceil(dur - tf.elapsed)}</text>` : ''}
          <!-- Green Lamp -->
          ${isGreen ? `<circle cx="324" cy="102" r="18" fill="rgba(16,185,129,0.4)"/>` : ''}
          <circle cx="324" cy="102" r="12" fill="${isGreen ? '#10b981' : '#0b261d'}" stroke="${isGreen ? '#6ee7b7' : '#475569'}" stroke-width="1.6"/>
          ${isGreen ? `<text x="324" y="106" class="svg-label-bold" fill="#0f172a" style="font-size:9px">${Math.ceil(dur - tf.elapsed)}</text>` : ''}

          <!-- Status Display Board -->
          <rect x="24" y="24" width="220" height="68" rx="10" fill="#0d192b" stroke="#1e3a5f" stroke-width="1.5"/>
          <text x="134" y="46" class="svg-label-bold" fill="#38bdf8" style="font-size:10.5px">SINGLE-LINE TRAFFIC HMI</text>
          <text x="134" y="64" class="svg-label-bold" fill="${isGreen ? '#34d399' : (isRed ? '#f87171' : '#fbbf24')}" style="font-size:11px">${tf.night ? 'CAUTION: BLINKING' : (tf.sysRun ? `${tf.phase} ACTIVE (${left}s)` : 'SYSTEM STANDBY')}</text>
          <text x="134" y="80" class="svg-label" fill="#94a3b8" style="font-size:9px">Loop: RED (5s) &rarr; GREEN (5s) &rarr; YELLOW (2s)</text>

          <!-- Animated Car on Single-Lane Road -->
          <g transform="translate(${tf.carX.toFixed(1)}, 144)">
            <rect x="0" y="0" width="54" height="26" rx="7" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.5"/>
            <rect x="28" y="4" width="14" height="18" rx="3" fill="#0f172a"/>
            <rect x="50" y="4" width="4" height="5" fill="#fef08a"/>
            <rect x="50" y="17" width="4" height="5" fill="#fef08a"/>
            <rect x="0" y="5" width="3" height="5" fill="#ef4444"/>
            <rect x="0" y="16" width="3" height="5" fill="#ef4444"/>
          </g>
        </svg>
      `;

      // FULL 4-NETWORK ZERO-OVERLAP SINGLE-LINE TRAFFIC LADDER (viewBox 0 0 760 365)
      tEls.ladSvg.innerHTML = `
        <svg viewBox="0 0 760 365" xmlns="http://www.w3.org/2000/svg">
          <!-- Network 1: Master Start/Stop Latch -->
          <rect x="4" y="4" width="752" height="102" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="21" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 1: Master Start / Stop Latch (%M20.0)</text>
          <line x1="18" y1="30" x2="18" y2="96" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 50, 140, 50, true)}
          ${ladContact(140, 50, 'START', '%I0.0', false, tf.startPulse, true)}
          ${ladWire(154, 50, 365, 50, tf.startPulse || tf.sysRun)}
          ${ladWire(95, 50, 95, 84, true)}
          ${ladWire(95, 84, 140, 84, true)}
          ${ladContact(140, 84, 'SYS_RUN', '%M20.0', false, tf.sysRun, true)}
          ${ladWire(154, 84, 215, 84, tf.sysRun)}
          ${ladWire(215, 84, 215, 50, tf.sysRun)}
          ${ladContact(365, 50, 'STOP_OK', '%I0.1', false, stopOk, tf.startPulse || tf.sysRun)}
          ${ladWire(379, 50, 610, 50, tf.sysRun)}
          ${ladCoil(610, 50, 'SYS_RUN', '%M20.0', tf.sysRun)}
          ${ladWire(626, 50, 742, 50, tf.sysRun)}

          <!-- Network 2: RED Lamp + TON T1 (5s) -->
          <rect x="4" y="114" width="752" height="76" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="131" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 2: RED Signal Output + TON T1 (5.0s)</text>
          <line x1="18" y1="140" x2="18" y2="182" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 162, 130, 162, true)}
          ${ladContact(130, 162, 'SYS_RUN', '%M20.0', false, tf.sysRun, true)}
          ${ladWire(144, 162, 265, 162, tf.sysRun)}
          ${ladContact(265, 162, 'T1_DONE', '%DB2.Q', true, isRed, tf.sysRun)}
          ${ladWire(279, 162, 390, 162, isRed)}
          <rect x="390" y="142" width="130" height="40" rx="5" fill="#0d1c33" stroke="${isRed ? '#10b981' : '#38bdf8'}" stroke-width="1.8"/>
          <text x="455" y="157" class="svg-label-bold" fill="#38bdf8" style="font-size:9.5px">TON T1 (%DB2)</text>
          <text x="455" y="172" class="svg-label" fill="${isRed ? '#34d399' : '#94a3b8'}" style="font-size:9px">ET: ${isRed ? tf.elapsed.toFixed(1) : '0.0'}s / 5s</text>
          ${ladWire(520, 162, 610, 162, isRed)}
          ${ladCoil(610, 162, 'RED_LAMP', '%Q0.0', isRed)}
          ${ladWire(626, 162, 742, 162, isRed)}

          <!-- Network 3: GREEN Lamp + TON T2 (5s) -->
          <rect x="4" y="198" width="752" height="76" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="215" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 3: GREEN Signal Output + TON T2 (5.0s)</text>
          <line x1="18" y1="224" x2="18" y2="266" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 246, 130, 246, true)}
          ${ladContact(130, 246, 'T1_DONE', '%DB2.Q', false, isGreen || (tf.sysRun && tf.phase === 'YELLOW'), true)}
          ${ladWire(144, 246, 265, 246, isGreen)}
          ${ladContact(265, 246, 'T2_DONE', '%DB3.Q', true, isGreen, isGreen)}
          ${ladWire(279, 246, 390, 246, isGreen)}
          <rect x="390" y="226" width="130" height="40" rx="5" fill="#0d1c33" stroke="${isGreen ? '#10b981' : '#38bdf8'}" stroke-width="1.8"/>
          <text x="455" y="241" class="svg-label-bold" fill="#38bdf8" style="font-size:9.5px">TON T2 (%DB3)</text>
          <text x="455" y="256" class="svg-label" fill="${isGreen ? '#34d399' : '#94a3b8'}" style="font-size:9px">ET: ${isGreen ? tf.elapsed.toFixed(1) : '0.0'}s / 5s</text>
          ${ladWire(520, 246, 610, 246, isGreen)}
          ${ladCoil(610, 246, 'GREEN_LAMP', '%Q0.2', isGreen)}
          ${ladWire(626, 246, 742, 246, isGreen)}

          <!-- Network 4: YELLOW Lamp + TON T3 (2s) / Night Blink -->
          <rect x="4" y="282" width="752" height="76" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="299" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 4: YELLOW Signal + TON T3 (2.0s) / Night Blink (%I0.2)</text>
          <line x1="18" y1="308" x2="18" y2="350" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 330, 130, 330, true)}
          ${ladContact(130, 330, 'T2_OR_NGT', '%DB3.Q', false, isYellow, true)}
          ${ladWire(144, 330, 390, 330, isYellow)}
          <rect x="390" y="310" width="130" height="40" rx="5" fill="#0d1c33" stroke="${isYellow ? '#10b981' : '#38bdf8'}" stroke-width="1.8"/>
          <text x="455" y="325" class="svg-label-bold" fill="#38bdf8" style="font-size:9.5px">TON T3 (%DB4)</text>
          <text x="455" y="340" class="svg-label" fill="${isYellow ? '#34d399' : '#94a3b8'}" style="font-size:9px">ET: ${isYellow && !tf.night ? tf.elapsed.toFixed(1) : '0.0'}s / 2s</text>
          ${ladWire(520, 330, 610, 330, isYellow)}
          ${ladCoil(610, 330, 'YELLOW_LAMP', '%Q0.1', isYellow)}
          ${ladWire(626, 330, 742, 330, isYellow)}
        </svg>
      `;
    }

    let blinkTick = 0;
    setInterval(() => {
      if (tf.night) {
        blinkTick += 1;
        if (blinkTick >= 5) { blinkTick = 0; tf.blink = !tf.blink; renderTraffic(); }
        return;
      }
      if (!tf.sysRun) return;
      tf.elapsed += 0.1;
      const lim = tf.phase === 'YELLOW' ? 2.0 : 5.0;
      if (tf.elapsed >= lim) {
        tf.elapsed = 0;
        tf.phase = tf.phase === 'RED' ? 'GREEN' : (tf.phase === 'GREEN' ? 'YELLOW' : 'RED');
      }
      renderTraffic();
    }, 100);

    setInterval(() => {
      if (!tf.sysRun && !tf.night) return;
      const canGo = tf.night || tf.phase === 'GREEN';
      // Stop car cleanly behind stop line (x=192) when RED or YELLOW
      if (canGo || tf.carX > 200 || tf.carX < 186) {
        tf.carX += 2.8;
        if (tf.carX > 440) tf.carX = -60;
      }
      renderTraffic();
    }, 35);

    tEls.btnStart.addEventListener('click', () => { tf.sysRun = true; tf.night = false; tf.startPulse = true; renderTraffic(); setTimeout(() => { tf.startPulse = false; renderTraffic(); }, 260); });
    tEls.btnNight.addEventListener('click', () => { tf.night = !tf.night; if (tf.night) tf.sysRun = true; renderTraffic(); });
    tEls.btnStop.addEventListener('click', () => { tf.sysRun = false; tf.night = false; tf.stopPressed = true; tf.elapsed = 0; tf.phase = 'RED'; renderTraffic(); setTimeout(() => { tf.stopPressed = false; renderTraffic(); }, 260); });
    renderTraffic();
  }

  // ==========================================================================
  // PROJECT 03: S7-1200 WATER TANK LEVEL CONTROL PLC + HMI (FULL 3 NETWORKS)
  // ==========================================================================
  const tk = {
    autoRun: false, fillPump: false, drainOpen: false,
    level: 25, lowSens: false, highSens: false,
    startPulse: false, stopPressed: false
  };

  const kEls = {
    hmiSvg: document.getElementById('s7TkHmiSvg'),
    ladSvg: document.getElementById('s7TkLadSvg'),
    lvlChip: document.getElementById('s7TkLvlChip'),
    pumpChip: document.getElementById('s7TkPumpChip'),
    btnStart: document.getElementById('btnS7TkStart'),
    btnStop: document.getElementById('btnS7TkStop'),
    btnDrain: document.getElementById('btnS7TkDrain'),
    tagI00: document.getElementById('tkTagI00'),
    tagI01: document.getElementById('tkTagI01'),
    tagI02: document.getElementById('tkTagI02'),
    tagI03: document.getElementById('tkTagI03'),
    tagQ00: document.getElementById('tkTagQ00'),
    tagQ01: document.getElementById('tkTagQ01'),
    tagQ02: document.getElementById('tkTagQ02'),
    tagM00: document.getElementById('tkTagM00'),
    tagLvlVal: document.getElementById('tkTagLvlVal'),
    segBar: document.getElementById('s7TkSegBar')
  };

  if (kEls.hmiSvg) {
    function renderTank() {
      const stopOk = !tk.stopPressed;
      const pct = Math.round(tk.level);
      const waterH = (tk.level / 100) * 136;
      const waterY = 180 - waterH;

      kEls.lvlChip.innerHTML = `LEVEL <strong>${pct}%</strong>`;
      kEls.pumpChip.innerHTML = `PUMP <strong>${tk.fillPump ? 'RUN' : 'OFF'}</strong>`;
      kEls.pumpChip.className = `s7-chip ${tk.fillPump ? 'on' : ''}`;

      kEls.tagI00.className = `s7-dot ${tk.startPulse ? 'on-green' : ''}`;
      kEls.tagI01.className = `s7-dot ${stopOk ? 'on-green' : ''}`;
      kEls.tagI02.className = `s7-dot ${tk.lowSens ? 'on-amber' : ''}`;
      kEls.tagI03.className = `s7-dot ${tk.highSens ? 'on-green' : ''}`;
      kEls.tagQ00.className = `s7-dot ${tk.fillPump ? 'on-green' : ''}`;
      kEls.tagQ01.className = `s7-dot ${tk.drainOpen ? 'on-cyan' : ''}`;
      kEls.tagQ02.className = `s7-dot ${tk.highSens ? 'on-green' : ''}`;
      kEls.tagM00.className = `s7-dot ${tk.autoRun ? 'on-green' : ''}`;
      kEls.tagLvlVal.textContent = `${pct}%`;

      const filledSegs = Math.round(tk.level / 20);
      kEls.segBar.querySelectorAll('.s7-seg').forEach((s, i) => s.classList.toggle('filled', i < filledSegs));

      // Tank Process HMI SVG
      kEls.hmiSvg.innerHTML = `
        <svg viewBox="0 0 430 210" xmlns="http://www.w3.org/2000/svg">
          <!-- Inflow Pump P1 & Pipe -->
          <rect x="28" y="130" width="56" height="40" rx="8" fill="#111c32" stroke="${tk.fillPump ? '#10b981' : '#475569'}" stroke-width="2"/>
          <text x="56" y="148" class="svg-label-bold" fill="${tk.fillPump ? '#34d399' : '#94a3b8'}">PUMP</text>
          <text x="56" y="162" class="svg-label" fill="#38bdf8">%Q0.0</text>
          <path d="M 56 130 L 56 26 L 210 26 L 210 46" fill="none" stroke="${tk.fillPump ? '#38bdf8' : '#334155'}" stroke-width="6"/>
          ${tk.fillPump ? `<path d="M 56 130 L 56 26 L 210 26 L 210 46" class="wire-neutral-flow"/>` : ''}

          <!-- Industrial Process Tank -->
          <rect x="135" y="42" width="150" height="142" rx="10" fill="#060b14" stroke="#475569" stroke-width="2.5"/>
          <rect x="138" y="${waterY.toFixed(1)}" width="144" height="${waterH.toFixed(1)}" rx="6" fill="rgba(56,189,248,0.42)"/>
          <line x1="138" y1="${waterY.toFixed(1)}" x2="282" y2="${waterY.toFixed(1)}" stroke="#38bdf8" stroke-width="2.5"/>
          <text x="210" y="118" class="svg-label-bold" fill="#f8fafc" style="font-size:18px">${pct}%</text>

          <!-- Level Sensor Probes -->
          <circle cx="294" cy="64" r="5" fill="${tk.highSens ? '#10b981' : '#334155'}"/>
          <text x="348" y="68" class="svg-label-bold" fill="${tk.highSens ? '#34d399' : '#94a3b8'}">HIGH 85% (%I0.3)</text>
          <circle cx="294" cy="154" r="5" fill="${tk.lowSens ? '#f59e0b' : '#334155'}"/>
          <text x="348" y="158" class="svg-label-bold" fill="${tk.lowSens ? '#fbbf24' : '#94a3b8'}">LOW 20% (%I0.2)</text>

          <!-- Drain Pipe & Valve -->
          <path d="M 285 170 L 365 170 L 365 198" fill="none" stroke="${tk.drainOpen && tk.level > 0 ? '#38bdf8' : '#334155'}" stroke-width="5"/>
          <rect x="315" y="160" width="38" height="20" rx="5" fill="#111c32" stroke="${tk.drainOpen ? '#38bdf8' : '#475569'}" stroke-width="1.6"/>
          <text x="334" y="173" class="svg-label-bold" fill="${tk.drainOpen ? '#38bdf8' : '#94a3b8'}" style="font-size:8.5px">${tk.drainOpen ? 'OPEN' : 'SHUT'}</text>
        </svg>
      `;

      // FULL 3-NETWORK ZERO-OVERLAP TANK LADDER (viewBox 0 0 760 315)
      kEls.ladSvg.innerHTML = `
        <svg viewBox="0 0 760 315" xmlns="http://www.w3.org/2000/svg">
          <!-- Network 1: Auto System Latch -->
          <rect x="4" y="4" width="752" height="102" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="21" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 1: Auto Level System Latch (%M0.0)</text>
          <line x1="18" y1="30" x2="18" y2="96" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 50, 140, 50, true)}
          ${ladContact(140, 50, 'START', '%I0.0', false, tk.startPulse, true)}
          ${ladWire(154, 50, 365, 50, tk.startPulse || tk.autoRun)}
          ${ladWire(95, 50, 95, 84, true)}
          ${ladWire(95, 84, 140, 84, true)}
          ${ladContact(140, 84, 'AUTO_RUN', '%M0.0', false, tk.autoRun, true)}
          ${ladWire(154, 84, 215, 84, tk.autoRun)}
          ${ladWire(215, 84, 215, 50, tk.autoRun)}
          ${ladContact(365, 50, 'STOP_OK', '%I0.1', false, stopOk, tk.startPulse || tk.autoRun)}
          ${ladWire(379, 50, 610, 50, tk.autoRun)}
          ${ladCoil(610, 50, 'AUTO_RUN', '%M0.0', tk.autoRun)}
          ${ladWire(626, 50, 742, 50, tk.autoRun)}

          <!-- Network 2: Hysteresis Fill Pump Control (Low -> High) -->
          <rect x="4" y="114" width="752" height="110" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="131" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 2: Hysteresis Fill Pump (Starts &le;20%, Latches until &ge;85%)</text>
          <line x1="18" y1="140" x2="18" y2="214" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 162, 115, 162, true)}
          ${ladContact(115, 162, 'AUTO_RUN', '%M0.0', false, tk.autoRun, true)}
          ${ladWire(129, 162, 245, 162, tk.autoRun)}
          ${ladContact(245, 162, 'LOW_SENS', '%I0.2', false, tk.lowSens, tk.autoRun)}
          ${ladWire(259, 162, 430, 162, tk.autoRun && (tk.lowSens || tk.fillPump))}
          <!-- Pump Self-Latch Branch -->
          ${ladWire(195, 162, 195, 198, tk.autoRun)}
          ${ladWire(195, 198, 245, 198, tk.autoRun)}
          ${ladContact(245, 198, 'FILL_PUMP', '%Q0.0', false, tk.fillPump, tk.autoRun)}
          ${ladWire(259, 198, 325, 198, tk.fillPump)}
          ${ladWire(325, 198, 325, 162, tk.fillPump)}

          ${ladContact(430, 162, 'HIGH_SENS', '%I0.3', true, !tk.highSens, tk.autoRun && (tk.lowSens || tk.fillPump))}
          ${ladWire(444, 162, 610, 162, tk.fillPump)}
          ${ladCoil(610, 162, 'FILL_PUMP', '%Q0.0', tk.fillPump)}
          ${ladWire(626, 162, 742, 162, tk.fillPump)}

          <!-- Network 3: Tank Full Indicator -->
          <rect x="4" y="232" width="752" height="76" rx="7" fill="#091322" stroke="#1e3a5f" stroke-width="1.2"/>
          <text x="16" y="249" class="svg-label-bold" style="text-anchor:start;font-size:10.5px" fill="#38bdf8">Network 3: Tank Full Status Lamp (%Q0.2)</text>
          <line x1="18" y1="258" x2="18" y2="300" stroke="#10b981" stroke-width="2.5"/>
          ${ladWire(18, 280, 245, 280, true)}
          ${ladContact(245, 280, 'HIGH_SENS', '%I0.3', false, tk.highSens, true)}
          ${ladWire(259, 280, 610, 280, tk.highSens)}
          ${ladCoil(610, 280, 'FULL_LAMP', '%Q0.2', tk.highSens)}
          ${ladWire(626, 280, 742, 280, tk.highSens)}
        </svg>
      `;
    }

    setInterval(() => {
      if (tk.fillPump) tk.level = Math.min(100, tk.level + 1.4);
      if (tk.drainOpen) tk.level = Math.max(0, tk.level - 1.1);
      tk.lowSens = tk.level <= 20;
      tk.highSens = tk.level >= 85;
      if (tk.autoRun) {
        if (tk.lowSens) tk.fillPump = true;
        if (tk.highSens) tk.fillPump = false;
      } else {
        tk.fillPump = false;
      }
      renderTank();
    }, 100);

    kEls.btnStart.addEventListener('click', () => { tk.autoRun = true; tk.startPulse = true; if (!tk.highSens) tk.fillPump = true; renderTank(); setTimeout(() => { tk.startPulse = false; renderTank(); }, 260); });
    kEls.btnStop.addEventListener('click', () => { tk.autoRun = false; tk.fillPump = false; tk.stopPressed = true; renderTank(); setTimeout(() => { tk.stopPressed = false; renderTank(); }, 260); });
    kEls.btnDrain.addEventListener('click', () => { tk.drainOpen = !tk.drainOpen; renderTank(); });
    renderTank();
  }
})();
