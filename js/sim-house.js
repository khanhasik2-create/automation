// ============================================================================
// MODULE 1: HOUSE WIRING SIMULATOR (Two-Way Staircase + MCB + RCCB Protection)
// ============================================================================
(function () {
  const state = {
    mcbOn: true,
    rccbOn: true,
    s1Up: true,
    s2Up: false,
    faultType: null // 'leak' | 'short' | null
  };

  const els = {
    svgWrap: document.getElementById('houseSvgContainer'),
    banner: document.getElementById('houseStatusBanner'),
    statusIcon: document.getElementById('houseStatusIcon'),
    statusText: document.getElementById('houseStatusText'),
    statusRight: document.getElementById('houseStatusRight'),
    canvasState: document.getElementById('houseCanvasState'),
    flowBox: document.getElementById('houseFlowBox'),
    btnMcb: document.getElementById('btnHouseMcb'),
    btnRccb: document.getElementById('btnHouseRccb'),
    btnS1: document.getElementById('btnHouseS1'),
    btnS2: document.getElementById('btnHouseS2'),
    btnLeak: document.getElementById('btnHouseLeak'),
    btnShort: document.getElementById('btnHouseShort'),
    btnReset: document.getElementById('houseResetBtn'),
    lampIcon: document.getElementById('houseLampIcon'),
    loadSpec: document.getElementById('houseLoadSpec'),
    loadBadge: document.getElementById('houseLoadBadge')
  };

  function wirePath(d, mode) {
    if (mode === 'live') {
      return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow"/>`;
    }
    if (mode === 'standby') {
      return `<path d="${d}" class="wire-standby"/>`;
    }
    if (mode === 'neutral-live') {
      return `<path d="${d}" class="wire-neutral"/><path d="${d}" class="wire-neutral-flow"/>`;
    }
    if (mode === 'neutral') {
      return `<path d="${d}" class="wire-neutral" opacity="0.55"/>`;
    }
    if (mode === 'fault') {
      return `<path d="${d}" class="wire-fault"/>`;
    }
    return `<path d="${d}" class="wire-off"/>`;
  }

  function render() {
    const supplyOk = state.mcbOn && state.rccbOn && !state.faultType;
    const circuitClosed = state.s1Up === state.s2Up;
    const lampOn = supplyOk && circuitClosed;

    const pwrIn = 'standby';
    const afterMcb = state.mcbOn ? (lampOn ? 'live' : 'standby') : 'off';
    const afterRccb = supplyOk ? (lampOn ? 'live' : 'standby') : 'off';

    const topTraveler = supplyOk && state.s1Up ? (lampOn ? 'live' : 'standby') : 'off';
    const botTraveler = supplyOk && !state.s1Up ? (lampOn ? 'live' : 'standby') : 'off';
    const toLamp = lampOn ? 'live' : 'off';
    const neutralMode = lampOn ? 'neutral-live' : (state.rccbOn ? 'neutral' : 'off');

    // SVG Schematic (viewBox 0 0 680 260)
    els.svgWrap.innerHTML = `
      <svg viewBox="0 0 680 260" xmlns="http://www.w3.org/2000/svg">
        <!-- Supply Labels -->
        <text x="36" y="55" class="svg-label-bold" fill="#f59e0b">L (230V)</text>
        <text x="36" y="218" class="svg-label-bold" fill="#38bdf8">N (0V)</text>

        <!-- Phase Line: Supply -> MCB -> RCCB -> S1 Common -->
        ${wirePath('M 66 52 L 112 52', lampOn ? 'live' : pwrIn)}
        ${wirePath('M 152 52 L 200 52', afterMcb)}
        ${wirePath('M 250 52 L 308 52 L 308 112 L 330 112', afterRccb)}

        <!-- Two-Way Traveler Wires -->
        ${wirePath('M 374 86 L 462 86', topTraveler)}
        ${wirePath('M 374 138 L 462 138', botTraveler)}

        <!-- S2 Common -> Lamp -->
        ${wirePath('M 506 112 L 575 112 L 575 130', toLamp)}

        <!-- Neutral Return: Lamp -> RCCB -> Supply N -->
        ${wirePath('M 575 174 L 575 215 L 250 215', neutralMode)}
        ${wirePath('M 200 215 L 66 215', lampOn ? 'neutral-live' : 'neutral')}

        <!-- MCB Breaker Block -->
        <g>
          <rect x="112" y="34" width="40" height="36" rx="6" fill="#111c32" stroke="${state.mcbOn ? '#10b981' : '#ef4444'}" stroke-width="2"/>
          <line x1="118" y1="52" x2="146" y2="${state.mcbOn ? 52 : 40}" stroke="${state.mcbOn ? '#34d399' : '#f87171'}" stroke-width="3" stroke-linecap="round"/>
          <text x="132" y="25" class="svg-label-bold">MCB 16A</text>
          <text x="132" y="84" class="svg-label" fill="${state.mcbOn ? '#34d399' : '#f87171'}">${state.mcbOn ? 'CLOSED' : 'TRIP/OFF'}</text>
        </g>

        <!-- RCCB 2-Pole Block -->
        <g>
          <rect x="200" y="34" width="50" height="198" rx="8" fill="#111c32" stroke="${state.rccbOn ? '#10b981' : '#ef4444'}" stroke-width="2" stroke-dasharray="4 2"/>
          <line x1="208" y1="52" x2="242" y2="${state.rccbOn ? 52 : 40}" stroke="${state.rccbOn ? '#34d399' : '#f87171'}" stroke-width="3" stroke-linecap="round"/>
          <line x1="208" y1="215" x2="242" y2="${state.rccbOn ? 215 : 203}" stroke="${state.rccbOn ? '#38bdf8' : '#f87171'}" stroke-width="3" stroke-linecap="round"/>
          <line x1="225" y1="62" x2="225" y2="205" stroke="#475569" stroke-width="1.5" stroke-dasharray="3 3"/>
          <text x="225" y="25" class="svg-label-bold">RCCB 30mA</text>
          <text x="225" y="138" class="svg-label" fill="${state.rccbOn ? '#34d399' : '#f87171'}">${state.rccbOn ? 'SAFE' : 'TRIPPED'}</text>
        </g>

        <!-- Switch S1 (Ground Floor SPDT) -->
        <g>
          <rect x="322" y="70" width="60" height="84" rx="8" fill="#111c32" stroke="#334155" stroke-width="1.5"/>
          <circle cx="332" cy="112" r="4" fill="#f59e0b"/>
          <circle cx="372" cy="86" r="4" fill="${state.s1Up ? '#34d399' : '#64748b'}"/>
          <circle cx="372" cy="138" r="4" fill="${!state.s1Up ? '#34d399' : '#64748b'}"/>
          <line x1="332" y1="112" x2="370" y2="${state.s1Up ? 87 : 137}" stroke="${supplyOk ? '#34d399' : '#94a3b8'}" stroke-width="3.2" stroke-linecap="round"/>
          <text x="352" y="61" class="svg-label-bold">S1 (Ground)</text>
          <text x="352" y="168" class="svg-label">${state.s1Up ? 'POS: UP' : 'POS: DOWN'}</text>
        </g>

        <!-- Switch S2 (1st Floor SPDT) -->
        <g>
          <rect x="454" y="70" width="60" height="84" rx="8" fill="#111c32" stroke="#334155" stroke-width="1.5"/>
          <circle cx="464" cy="86" r="4" fill="${state.s2Up ? '#34d399' : '#64748b'}"/>
          <circle cx="464" cy="138" r="4" fill="${!state.s2Up ? '#34d399' : '#64748b'}"/>
          <circle cx="504" cy="112" r="4" fill="${lampOn ? '#34d399' : '#94a3b8'}"/>
          <line x1="504" y1="112" x2="466" y2="${state.s2Up ? 87 : 137}" stroke="${lampOn ? '#34d399' : '#94a3b8'}" stroke-width="3.2" stroke-linecap="round"/>
          <text x="484" y="61" class="svg-label-bold">S2 (1st Floor)</text>
          <text x="484" y="168" class="svg-label">${state.s2Up ? 'POS: UP' : 'POS: DOWN'}</text>
        </g>

        <!-- Lamp Load -->
        <g>
          ${lampOn ? `<circle cx="575" cy="152" r="34" fill="rgba(250, 204, 21, 0.22)"/>` : ''}
          <circle cx="575" cy="152" r="22" fill="${lampOn ? '#facc15' : '#1e293b'}" stroke="${lampOn ? '#fef08a' : '#475569'}" stroke-width="2.5"/>
          <line x1="564" y1="141" x2="586" y2="163" stroke="${lampOn ? '#713f12' : '#64748b'}" stroke-width="2"/>
          <line x1="586" y1="141" x2="564" y2="163" stroke="${lampOn ? '#713f12' : '#64748b'}" stroke-width="2"/>
          <text x="628" y="148" class="svg-label-bold">LAMP</text>
          <text x="628" y="162" class="svg-label" fill="${lampOn ? '#facc15' : '#94a3b8'}">${lampOn ? 'ON (18W)' : 'OFF'}</text>
        </g>

        <!-- Traveler Labels -->
        <text x="418" y="79" class="svg-label">Traveler 1</text>
        <text x="418" y="152" class="svg-label">Traveler 2</text>
      </svg>
    `;

    // Update Banner & Controls
    if (state.faultType === 'leak') {
      els.banner.className = 'status-banner fault';
      els.statusText.textContent = 'RCCB TRIPPED — Earth Leakage (>30mA) detected! Phase & Neutral isolated for shock protection.';
      els.statusRight.textContent = 'FAULT: EARTH LEAK';
      els.canvasState.className = 'canvas-state is-fault';
      els.canvasState.textContent = 'RCCB TRIPPED (SAFETY ISOLATION)';
      els.flowBox.className = 'flow-terminal fault';
      els.flowBox.textContent = 'TRIP ALERT: Imbalance I_phase != I_neutral (>30mA) -> RCCB opened both poles in 28ms. Press Reset.';
    } else if (state.faultType === 'short') {
      els.banner.className = 'status-banner fault';
      els.statusText.textContent = 'MCB TRIPPED — Overcurrent / Short Circuit detected! Magnetic trip opened Phase L.';
      els.statusRight.textContent = 'FAULT: SHORT CIRCUIT';
      els.canvasState.className = 'canvas-state is-fault';
      els.canvasState.textContent = 'MCB TRIPPED (OVERCURRENT)';
      els.flowBox.className = 'flow-terminal fault';
      els.flowBox.textContent = 'TRIP ALERT: High fault current (>80A) -> MCB 16A magnetic coil tripped instantaneously. Press Reset.';
    } else if (lampOn) {
      els.banner.className = 'status-banner running';
      els.statusText.textContent = `STAIRCASE LAMP ON — Both S1 and S2 are ${state.s1Up ? 'UP' : 'DOWN'} (Closed Traveler Path).`;
      els.statusRight.textContent = '230V AC · 0.08 A';
      els.canvasState.className = 'canvas-state is-live';
      els.canvasState.textContent = 'LAMP: ENERGIZED (ON)';
      els.flowBox.className = 'flow-terminal';
      els.flowBox.textContent = `LIVE FLOW: 230V Phase -> MCB -> RCCB -> S1 (${state.s1Up ? 'UP' : 'DOWN'}) -> Traveler ${state.s1Up ? '1' : '2'} -> S2 (${state.s2Up ? 'UP' : 'DOWN'}) -> Lamp -> Neutral`;
    } else {
      els.banner.className = 'status-banner standby';
      els.statusText.textContent = supplyOk
        ? 'STANDBY — MCB & RCCB ON, Lamp OFF (S1 and S2 on opposite travelers).'
        : 'POWER ISOLATED — Turn ON both MCB and RCCB to energize circuit.';
      els.statusRight.textContent = supplyOk ? '230V AC · 0.00 A' : 'ISOLATED (0V)';
      els.canvasState.className = 'canvas-state';
      els.canvasState.textContent = supplyOk ? 'LAMP: OFF (STANDBY 230V)' : 'SUPPLY: ISOLATED (0V)';
      els.flowBox.className = 'flow-terminal standby';
      els.flowBox.textContent = supplyOk
        ? `OPEN PATH: 230V Phase -> MCB -> RCCB -> S1 (${state.s1Up ? 'UP' : 'DOWN'}) != S2 (${state.s2Up ? 'UP' : 'DOWN'}) [Lamp OFF]`
        : 'CIRCUIT ISOLATED: Upstream breaker is OFF. No live voltage on staircase switches.';
    }

    // Buttons state
    els.btnMcb.textContent = `Main MCB: ${state.mcbOn ? 'ON' : 'OFF'}`;
    els.btnMcb.className = `ctrl-btn ${state.mcbOn ? 'btn-start' : 'btn-stop'}`;

    els.btnRccb.textContent = `RCCB 30mA: ${state.rccbOn ? 'ON' : 'OFF'}`;
    els.btnRccb.className = `ctrl-btn ${state.rccbOn ? 'btn-start' : 'btn-stop'}`;

    els.btnS1.textContent = `Ground Switch S1: ${state.s1Up ? 'UP' : 'DOWN'}`;
    els.btnS1.className = `ctrl-btn ${state.s1Up ? 'btn-amber active' : 'btn-neutral'}`;

    els.btnS2.textContent = `1st Floor S2: ${state.s2Up ? 'UP' : 'DOWN'}`;
    els.btnS2.className = `ctrl-btn ${state.s2Up ? 'btn-amber active' : 'btn-neutral'}`;

    // Lamp Widget
    els.lampIcon.className = `motor-rotor ${lampOn ? 'running' : (state.faultType ? 'fault' : '')}`;
    els.loadSpec.textContent = lampOn ? 'ON · 230V AC · 0.08 A (18W)' : (state.faultType ? 'TRIPPED · 0V AC' : 'OFF · 230V Standby · 0.00 A');
    els.loadBadge.className = `motor-badge ${lampOn ? 'run' : (state.faultType ? 'fault' : '')}`;
    els.loadBadge.textContent = lampOn ? 'ON' : (state.faultType ? 'TRIP' : 'OFF');
  }

  // Event Listeners
  els.btnMcb.addEventListener('click', () => {
    if (state.faultType === 'short') state.faultType = null;
    state.mcbOn = !state.mcbOn;
    render();
  });

  els.btnRccb.addEventListener('click', () => {
    if (state.faultType === 'leak') state.faultType = null;
    state.rccbOn = !state.rccbOn;
    render();
  });

  els.btnS1.addEventListener('click', () => { state.s1Up = !state.s1Up; render(); });
  els.btnS2.addEventListener('click', () => { state.s2Up = !state.s2Up; render(); });

  els.btnLeak.addEventListener('click', () => {
    state.faultType = 'leak';
    state.rccbOn = false;
    render();
  });

  els.btnShort.addEventListener('click', () => {
    state.faultType = 'short';
    state.mcbOn = false;
    render();
  });

  els.btnReset.addEventListener('click', () => {
    state.mcbOn = true;
    state.rccbOn = true;
    state.s1Up = true;
    state.s2Up = false;
    state.faultType = null;
    render();
  });

  render();

  // ==========================================================================
  // SLIDE 1: LIVE HOME LOAD & CABLE / MCB CALCULATOR + ANIMATED BUSBAR
  // ==========================================================================
  const loads = {
    light:  { label: 'LED Lights', watts: 36,   on: true  },
    fan:    { label: 'Ceiling Fan', watts: 75,  on: true  },
    fridge: { label: 'Fridge', watts: 250,      on: false },
    pump:   { label: 'Water Pump', watts: 750,  on: false },
    ac:     { label: 'Split AC 1.5T', watts: 1500, on: false }
  };

  const hcSvg = document.getElementById('hcSvgContainer');
  const hcState = document.getElementById('hcCanvasState');
  const hcFormula = document.getElementById('hcFormulaBox');
  const hcBtns = document.querySelectorAll('[data-hc-load]');
  const hcReset = document.getElementById('hcResetBtn');

  if (hcSvg) {
    function renderHc() {
      let totalW = 0;
      Object.values(loads).forEach(l => { if (l.on) totalW += l.watts; });
      const amps = totalW > 0 ? totalW / (230 * 0.85) : 0;
      const mcb = amps <= 4.5 ? '6A' : (amps <= 8 ? '10A' : (amps <= 13 ? '16A' : '25A'));
      const cable = amps <= 8 ? '1.5 mm²' : (amps <= 15 ? '2.5 mm²' : '4.0 mm²');
      const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
      const wLine = (d, active) => active
        ? `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`
        : `<path d="${d}" class="wire-off"/>`;

      const keys = Object.keys(loads);
      const branches = keys.map((k, idx) => {
        const l = loads[k];
        const x = 190 + idx * 96;
        return `
          ${wLine(`M ${x} 52 L ${x} 96`, l.on)}
          <rect x="${x - 36}" y="96" width="72" height="44" rx="7" fill="#111c32" stroke="${l.on ? '#10b981' : '#334155'}" stroke-width="1.8"/>
          <text x="${x}" y="114" class="svg-label-bold" fill="${l.on ? '#34d399' : '#64748b'}" style="font-size:9px">${l.label}</text>
          <text x="${x}" y="129" class="svg-label" fill="${l.on ? '#e2e8f0' : '#475569'}">${l.watts}W</text>
        `;
      }).join('');

      hcSvg.innerHTML = `
        <svg viewBox="0 0 680 152" xmlns="http://www.w3.org/2000/svg">
          <rect x="14" y="26" width="106" height="52" rx="8" fill="#111c32" stroke="${totalW > 0 ? '#10b981' : '#475569'}" stroke-width="2"/>
          <text x="67" y="47" class="svg-label-bold" fill="#fbbf24">230V MAIN DB</text>
          <text x="67" y="64" class="svg-label" fill="#34d399">${amps.toFixed(2)} A · ${mcb}</text>
          ${wLine('M 120 52 L 574 52', totalW > 0)}
          ${branches}
        </svg>
      `;

      hcState.textContent = `TOTAL: ${totalW} W · ${amps.toFixed(2)} A · MCB: ${mcb} · CABLE: ${cable}`;
      hcFormula.textContent = `I = P / (V × PF) = ${totalW} / (230 × 0.85) = ${amps.toFixed(2)} A → Recommended: ${mcb} MCB & ${cable} Copper Cable`;

      hcBtns.forEach(btn => {
        const key = btn.getAttribute('data-hc-load');
        const l = loads[key];
        btn.textContent = `${l.label} (${l.watts}W): ${l.on ? 'ON' : 'OFF'}`;
        btn.className = `ctrl-btn ${l.on ? 'btn-start' : 'btn-neutral'}`;
      });
    }

    hcBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-hc-load');
        loads[key].on = !loads[key].on;
        renderHc();
      });
    });

    if (hcReset) {
      hcReset.addEventListener('click', () => {
        loads.light.on = true; loads.fan.on = true;
        loads.fridge.on = false; loads.pump.on = false; loads.ac.on = false;
        renderHc();
      });
    }

    renderHc();
  }
})();

