// ============================================================================
// MODULE 5: PLC AUTOMATED WATER TANK PROCESS SIMULATOR
// ============================================================================
(function () {
  const plc = {
    cpuRun: true,
    sysAuto: false,      // M0.0
    fillPump: false,     // Q0.0
    drainOpen: false,    // Q0.1
    tankLevel: 25,       // 0..100 %
    lowSensor: false,    // I0.2 (true when <= 20%)
    highSensor: false,   // I0.3 (true when >= 85%)
    startPulse: false
  };

  const els = {
    svg: document.getElementById('plcSvgContainer'),
    banner: document.getElementById('plcStatusBanner'),
    statusText: document.getElementById('plcStatusText'),
    statusRight: document.getElementById('plcStatusRight'),
    canvasState: document.getElementById('plcCanvasState'),
    flowBox: document.getElementById('plcFlowBox'),
    btnCpu: document.getElementById('btnPlcCpu'),
    btnStart: document.getElementById('btnPlcStart'),
    btnStop: document.getElementById('btnPlcStop'),
    btnDrain: document.getElementById('btnPlcDrain'),
    btnReset: document.getElementById('plcResetBtn'),
    ledI00: document.getElementById('ledI00'),
    ledI01: document.getElementById('ledI01'),
    ledI02: document.getElementById('ledI02'),
    ledI03: document.getElementById('ledI03'),
    ledQ00: document.getElementById('ledQ00'),
    ledQ01: document.getElementById('ledQ01'),
    ledQ02: document.getElementById('ledQ02'),
    ledM00: document.getElementById('ledM00'),
    pumpIcon: document.getElementById('plcPumpIcon'),
    pumpSpec: document.getElementById('plcPumpSpec'),
    pumpBadge: document.getElementById('plcPumpBadge')
  };

  function wire(d, mode) {
    if (mode === 'live') {
      const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
      return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
    }
    if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
    return `<path d="${d}" class="wire-off"/>`;
  }

  function render() {
    const waterH = (plc.tankLevel / 100) * 140;
    const waterY = 198 - waterH;
    const nw1Live = plc.cpuRun && plc.sysAuto;
    const nw2Live = plc.cpuRun && plc.fillPump;
    const nw3Live = plc.cpuRun && plc.highSensor;

    els.svg.innerHTML = `
      <svg viewBox="0 0 680 245" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Side: Live PLC Ladder Logic (NW1, NW2, NW3) -->
        <text x="36" y="22" class="svg-label-bold" fill="#f59e0b">L</text>
        <text x="415" y="22" class="svg-label-bold" fill="#94a3b8">N</text>
        ${wire('M 36 30 L 36 225', plc.cpuRun ? 'live' : 'off')}
        ${wire('M 415 30 L 415 225', nw1Live || nw2Live || nw3Live ? 'live' : 'off')}

        <!-- NW1: Auto System Latch M0.0 -->
        <text x="16" y="62" class="svg-label">NW1</text>
        ${wire('M 36 58 L 125 58', plc.cpuRun ? (nw1Live ? 'live' : 'standby') : 'off')}
        <text x="142" y="42" class="svg-label-bold">Start / M0.0</text>
        <line x1="125" y1="47" x2="125" y2="69" stroke="${nw1Live ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="143" y1="47" x2="143" y2="69" stroke="${nw1Live ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${nw1Live ? `<line x1="125" y1="58" x2="143" y2="58" stroke="#34d399" stroke-width="3"/>` : ''}

        ${wire('M 143 58 L 240 58', nw1Live ? 'live' : 'off')}
        <text x="250" y="42" class="svg-label-bold">Stop I0.1</text>
        <line x1="240" y1="47" x2="240" y2="69" stroke="${nw1Live ? '#34d399' : '#94a3b8'}" stroke-width="3"/>
        <line x1="258" y1="47" x2="258" y2="69" stroke="${nw1Live ? '#34d399' : '#94a3b8'}" stroke-width="3"/>
        <line x1="238" y1="68" x2="260" y2="48" stroke="${nw1Live ? '#34d399' : '#94a3b8'}" stroke-width="2.2"/>

        ${wire('M 258 58 L 348 58', nw1Live ? 'live' : 'off')}
        <circle cx="364" cy="58" r="15" fill="#111c32" stroke="${nw1Live ? '#34d399' : '#475569'}" stroke-width="2.4"/>
        <text x="364" y="62" class="svg-label-bold" fill="${nw1Live ? '#34d399' : '#94a3b8'}">M0.0</text>
        ${wire('M 379 58 L 415 58', nw1Live ? 'live' : 'off')}

        <!-- NW2: Fill Pump Q0.0 (Hysteresis Low->High) -->
        <text x="16" y="132" class="svg-label">NW2</text>
        ${wire('M 36 128 L 105 128', nw1Live ? (nw2Live ? 'live' : 'standby') : 'off')}
        <text x="114" y="112" class="svg-label-bold">M0.0</text>
        <line x1="105" y1="117" x2="105" y2="139" stroke="${nw1Live ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="123" y1="117" x2="123" y2="139" stroke="${nw1Live ? '#34d399' : '#64748b'}" stroke-width="3"/>

        ${wire('M 123 128 L 185 128', nw1Live ? (nw2Live ? 'live' : 'standby') : 'off')}
        <text x="194" y="112" class="svg-label-bold">Low/Q0.0</text>
        <line x1="185" y1="117" x2="185" y2="139" stroke="${nw2Live || plc.lowSensor ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="203" y1="117" x2="203" y2="139" stroke="${nw2Live || plc.lowSensor ? '#34d399' : '#64748b'}" stroke-width="3"/>

        ${wire('M 203 128 L 265 128', nw2Live ? 'live' : 'off')}
        <text x="274" y="112" class="svg-label-bold">High (NC)</text>
        <line x1="265" y1="117" x2="265" y2="139" stroke="${plc.highSensor ? '#ef4444' : (nw2Live ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        <line x1="283" y1="117" x2="283" y2="139" stroke="${plc.highSensor ? '#ef4444' : (nw2Live ? '#34d399' : '#94a3b8')}" stroke-width="3"/>
        ${!plc.highSensor ? `<line x1="263" y1="138" x2="285" y2="118" stroke="${nw2Live ? '#34d399' : '#94a3b8'}" stroke-width="2.2"/>` : ''}

        ${wire('M 283 128 L 348 128', nw2Live ? 'live' : 'off')}
        <circle cx="364" cy="128" r="15" fill="#111c32" stroke="${nw2Live ? '#34d399' : '#475569'}" stroke-width="2.4"/>
        <text x="364" y="132" class="svg-label-bold" fill="${nw2Live ? '#34d399' : '#94a3b8'}">Q0.0</text>
        ${wire('M 379 128 L 415 128', nw2Live ? 'live' : 'off')}

        <!-- NW3: Tank Full Indicator Q0.2 -->
        <text x="16" y="202" class="svg-label">NW3</text>
        ${wire('M 36 198 L 185 198', plc.cpuRun ? (nw3Live ? 'live' : 'standby') : 'off')}
        <text x="194" y="182" class="svg-label-bold">High I0.3</text>
        <line x1="185" y1="187" x2="185" y2="209" stroke="${nw3Live ? '#34d399' : '#64748b'}" stroke-width="3"/>
        <line x1="203" y1="187" x2="203" y2="209" stroke="${nw3Live ? '#34d399' : '#64748b'}" stroke-width="3"/>
        ${wire('M 203 198 L 348 198', nw3Live ? 'live' : 'off')}
        <circle cx="364" cy="198" r="15" fill="#111c32" stroke="${nw3Live ? '#34d399' : '#475569'}" stroke-width="2.4"/>
        <text x="364" y="202" class="svg-label-bold" fill="${nw3Live ? '#34d399' : '#94a3b8'}">Q0.2</text>
        ${wire('M 379 198 L 415 198', nw3Live ? 'live' : 'off')}

        <!-- Right Side: Live Animated Industrial Water Tank -->
        <rect x="475" y="54" width="145" height="148" rx="10" fill="#060b14" stroke="#475569" stroke-width="2.5"/>
        <!-- Water Fill -->
        <rect x="478" y="${waterY.toFixed(1)}" width="139" height="${waterH.toFixed(1)}" rx="6" fill="rgba(56, 189, 248, 0.42)"/>
        <line x1="478" y1="${waterY.toFixed(1)}" x2="617" y2="${waterY.toFixed(1)}" stroke="#38bdf8" stroke-width="2.5"/>

        <!-- Inflow Pipe (When Pump Q0.0 ON) -->
        ${plc.fillPump ? `<path d="M 448 34 L 548 34 L 548 56" class="wire-neutral"/><path d="M 448 34 L 548 34 L 548 56" class="wire-neutral-flow"/>` : `<path d="M 448 34 L 548 34 L 548 56" class="wire-off"/>`}
        <!-- Drain Pipe (When Drain ON) -->
        ${plc.drainOpen && plc.tankLevel > 0 ? `<path d="M 548 202 L 548 232" class="wire-neutral"/><path d="M 548 202 L 548 232" class="wire-neutral-flow"/>` : `<path d="M 548 202 L 548 232" class="wire-off"/>`}

        <!-- Sensor Markers on Tank -->
        <circle cx="628" cy="79" r="5" fill="${plc.highSensor ? '#10b981' : '#334155'}"/>
        <text x="653" y="83" class="svg-label" fill="${plc.highSensor ? '#34d399' : '#94a3b8'}">HI 85%</text>

        <circle cx="628" cy="170" r="5" fill="${plc.lowSensor ? '#f59e0b' : '#334155'}"/>
        <text x="653" y="174" class="svg-label" fill="${plc.lowSensor ? '#fbbf24' : '#94a3b8'}">LO 20%</text>

        <text x="548" y="132" class="svg-label-bold" fill="#f8fafc" style="font-size:15px">${Math.round(plc.tankLevel)}%</text>
        <text x="548" y="24" class="svg-label-bold" fill="#38bdf8">PROCESS TANK</text>
      </svg>
    `;

    // Update I/O LEDs
    els.ledI00.className = `led ${plc.startPulse ? 'on-green' : ''}`;
    els.ledI01.className = 'led on-green'; // NC Stop healthy
    els.ledI02.className = `led ${plc.lowSensor ? 'on-amber' : ''}`;
    els.ledI03.className = `led ${plc.highSensor ? 'on-green' : ''}`;
    els.ledQ00.className = `led ${plc.fillPump ? 'on-green' : ''}`;
    els.ledQ01.className = `led ${plc.drainOpen ? 'on-amber' : ''}`;
    els.ledQ02.className = `led ${plc.highSensor && plc.cpuRun ? 'on-green' : ''}`;
    els.ledM00.className = `led ${plc.sysAuto && plc.cpuRun ? 'on-green' : ''}`;

    // Controls & Status Banner
    els.btnCpu.textContent = `CPU: ${plc.cpuRun ? 'RUN' : 'STOP'}`;
    els.btnCpu.className = `ctrl-btn ${plc.cpuRun ? 'btn-start' : 'btn-danger-outline active'}`;
    els.btnDrain.textContent = `Open Drain Valve (Consume Water): ${plc.drainOpen ? 'OPEN' : 'OFF'}`;
    els.btnDrain.className = `ctrl-btn ${plc.drainOpen ? 'btn-amber active' : 'btn-neutral'}`;

    els.pumpIcon.className = `motor-rotor ${plc.fillPump ? 'running spin-cw' : ''}`;
    els.pumpSpec.textContent = `${plc.fillPump ? 'PUMPING WATER' : 'IDLE'} · Tank Level: ${Math.round(plc.tankLevel)}%`;
    els.pumpBadge.className = `motor-badge ${plc.fillPump ? 'run' : ''}`;
    els.pumpBadge.textContent = plc.fillPump ? 'RUN' : 'IDLE';

    if (!plc.cpuRun) {
      els.banner.className = 'status-banner fault';
      els.statusText.textContent = 'PLC CPU IN STOP MODE — Ladder scan halted. All outputs forced OFF safely.';
      els.statusRight.textContent = 'SCAN: HALTED · CPU STOP';
      els.canvasState.className = 'canvas-state is-fault';
      els.canvasState.textContent = `CPU: STOP · LEVEL: ${Math.round(plc.tankLevel)}%`;
      els.flowBox.className = 'flow-terminal fault';
      els.flowBox.textContent = 'PLC HALTED: Switch CPU back to RUN to resume real-time ladder execution.';
    } else if (plc.sysAuto) {
      els.banner.className = 'status-banner running';
      els.statusText.textContent = plc.fillPump
        ? `AUTO MODE ACTIVE — Fill Pump Q0.0 running until High Level Sensor I0.3 (85%) triggers.`
        : `AUTO MODE ACTIVE — Tank level healthy (${Math.round(plc.tankLevel)}%). Open Drain Valve to watch auto-refill at 20%!`;
      els.statusRight.textContent = 'SCAN: 2.1 ms · CPU RUN';
      els.canvasState.className = 'canvas-state is-live';
      els.canvasState.textContent = `CPU: RUN · AUTO · LEVEL: ${Math.round(plc.tankLevel)}%`;
      els.flowBox.className = 'flow-terminal';
      els.flowBox.textContent = `PLC SCAN: I0.2(Low)=${plc.lowSensor ? 1 : 0}, I0.3(High)=${plc.highSensor ? 1 : 0} -> M0.0=1 -> Q0.0(Pump)=${plc.fillPump ? 1 : 0}, Q0.2(Full)=${plc.highSensor ? 1 : 0}`;
    } else {
      els.banner.className = 'status-banner standby';
      els.statusText.textContent = 'PLC IN RUN MODE — Press Start (I0.0) to latch M0.0 and begin automatic tank level control.';
      els.statusRight.textContent = 'SCAN: 2.4 ms · CPU RUN';
      els.canvasState.className = 'canvas-state';
      els.canvasState.textContent = `CPU: RUN · STANDBY · LEVEL: ${Math.round(plc.tankLevel)}%`;
      els.flowBox.className = 'flow-terminal standby';
      els.flowBox.textContent = 'PLC READY: Waiting for I0.0 Start PB to energize internal memory bit M0.0.';
    }
  }

  // PLC Scan Cycle Loop (100ms)
  setInterval(() => {
    // 1. Update Physical Tank Level
    if (plc.fillPump) plc.tankLevel = Math.min(100, plc.tankLevel + 1.4);
    if (plc.drainOpen) plc.tankLevel = Math.max(0, plc.tankLevel - 1.1);

    // 2. Read Field Sensors (Inputs)
    plc.lowSensor = plc.tankLevel <= 20;
    plc.highSensor = plc.tankLevel >= 85;

    // 3. Execute Ladder Logic (only if CPU is in RUN mode)
    if (!plc.cpuRun) {
      plc.fillPump = false;
    } else if (plc.sysAuto) {
      if (plc.lowSensor) plc.fillPump = true;
      if (plc.highSensor) plc.fillPump = false;
    } else {
      plc.fillPump = false;
    }

    render();
  }, 100);

  els.btnCpu.addEventListener('click', () => {
    plc.cpuRun = !plc.cpuRun;
    if (!plc.cpuRun) plc.fillPump = false;
    render();
  });

  els.btnStart.addEventListener('click', () => {
    if (!plc.cpuRun) return;
    plc.sysAuto = true;
    plc.startPulse = true;
    // Start pumping immediately if below high level on initial start
    if (!plc.highSensor) plc.fillPump = true;
    render();
    setTimeout(() => { plc.startPulse = false; render(); }, 300);
  });

  els.btnStop.addEventListener('click', () => {
    plc.sysAuto = false;
    plc.fillPump = false;
    render();
  });

  els.btnDrain.addEventListener('click', () => {
    plc.drainOpen = !plc.drainOpen;
    render();
  });

  els.btnReset.addEventListener('click', () => {
    plc.cpuRun = true;
    plc.sysAuto = false;
    plc.fillPump = false;
    plc.drainOpen = false;
    plc.tankLevel = 25;
    render();
  });

  render();
})();

