// ============================================================================
// MODULE 08: 11kV / 415V DISTRIBUTION SUBSTATION + PFI LIVE SIMULATOR
// MODULE 09: 5 kW HYBRID SOLAR PV + MPPT + NET METERING LIVE SIMULATOR
// ============================================================================
(function () {
  function wireSync(d, mode) {
    if (mode === 'live') {
      const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
      return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
    }
    if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
    if (mode === 'fault') return `<path d="${d}" class="wire-fault"/>`;
    if (mode === 'neutral-live') {
      const dly = -((Date.now() / 1000) % 2.8).toFixed(2);
      return `<path d="${d}" class="wire-neutral"/><path d="${d}" class="wire-neutral-flow" style="animation-delay:${dly}s"/>`;
    }
    return `<path d="${d}" class="wire-off"/>`;
  }

  // ==========================================================================
  // MODULE 08: 11kV / 415V SUBSTATION, 500 kVA TRANSFORMER & PFI BANK
  // ==========================================================================
  const sub = { vcbClosed: true, acbClosed: true, pfiOn: false, fault: false, loadKw: 250 };
  const sEls = {
    svg: document.getElementById('subSvg'),
    banner: document.getElementById('subBanner'),
    text: document.getElementById('subText'),
    right: document.getElementById('subRight'),
    state: document.getElementById('subCanvasState'),
    flow: document.getElementById('subFlow'),
    dispKva: document.getElementById('subDispKva'),
    dispPf: document.getElementById('subDispPf'),
    dispAmp: document.getElementById('subDispAmp'),
    dispKw: document.getElementById('subDispKw'),
    btnVcb: document.getElementById('btnSubVcb'),
    btnAcb: document.getElementById('btnSubAcb'),
    btnPfi: document.getElementById('btnSubPfi'),
    btnFault: document.getElementById('btnSubFault'),
    btnReset: document.getElementById('subResetBtn'),
    slider: document.getElementById('subKwSlider'),
    kwVal: document.getElementById('subKwVal'),
    icon: document.getElementById('subIcon'),
    spec: document.getElementById('subSpec'),
    badge: document.getElementById('subBadge')
  };

  if (sEls.svg) {
    function renderSub() {
      const htLive = sub.vcbClosed && !sub.fault;
      const ltLive = htLive && sub.acbClosed;
      const pf = sub.pfiOn ? 0.98 : 0.78;
      const activeKw = ltLive ? sub.loadKw : 0;
      const kva = ltLive ? activeKw / pf : 0;
      const ltAmp = ltLive ? (kva * 1000) / (Math.sqrt(3) * 415) : 0;
      const loadPct = Math.min(100, Math.round((kva / 500) * 100));
      const tempC = ltLive ? Math.round(36 + loadPct * 0.32) : 28;

      sEls.dispKva.textContent = `${Math.round(kva)} kVA`;
      sEls.dispPf.textContent = ltLive ? pf.toFixed(2) : '--';
      sEls.dispPf.style.color = sub.pfiOn ? '#34d399' : '#fbbf24';
      sEls.dispAmp.textContent = `${Math.round(ltAmp)} A`;
      sEls.dispKw.textContent = `${activeKw} kW`;
      sEls.kwVal.textContent = `${sub.loadKw} kW`;

      sEls.btnVcb.textContent = `11kV VCB: ${sub.vcbClosed ? 'CLOSED' : 'OPEN'}`;
      sEls.btnVcb.className = `ctrl-btn ${sub.vcbClosed ? 'btn-start' : 'btn-stop'}`;
      sEls.btnAcb.textContent = `LT ACB (800A): ${sub.acbClosed ? 'CLOSED' : 'OPEN'}`;
      sEls.btnAcb.className = `ctrl-btn ${sub.acbClosed ? 'btn-start' : 'btn-stop'}`;
      sEls.btnPfi.textContent = `⚡ PFI Capacitor Bank: ${sub.pfiOn ? 'ON (PF 0.98)' : 'OFF (PF 0.78)'}`;
      sEls.btnPfi.className = `ctrl-btn btn-amber ${sub.pfiOn ? 'active' : ''}`;
      sEls.btnFault.className = `ctrl-btn btn-danger-outline ${sub.fault ? 'active' : ''}`;

      sEls.svg.innerHTML = `
        <svg viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg">
          <!-- 11kV Incoming Feeder -->
          <rect x="14" y="68" width="84" height="54" rx="8" fill="#111c32" stroke="${sub.fault ? '#ef4444' : '#f59e0b'}" stroke-width="2"/>
          <text x="56" y="90" class="svg-label-bold" fill="#fbbf24">11kV GRID</text>
          <text x="56" y="106" class="svg-label">HT Feeder</text>

          ${wireSync('M 98 95 L 146 95', sub.fault ? 'fault' : (htLive ? 'live' : 'standby'))}

          <!-- 11kV VCB -->
          <rect x="146" y="68" width="76" height="54" rx="8" fill="#060b14" stroke="${htLive ? '#10b981' : (sub.fault ? '#ef4444' : '#475569')}" stroke-width="2"/>
          <text x="184" y="88" class="svg-label-bold" fill="${htLive ? '#34d399' : '#f87171'}">11kV VCB</text>
          <text x="184" y="106" class="svg-label">${htLive ? 'CLOSED' : (sub.fault ? 'TRIPPED' : 'OPEN')}</text>

          ${wireSync('M 222 95 L 274 95', htLive ? 'live' : 'off')}

          <!-- 500 kVA Step-Down Transformer (Delta-Star) -->
          <circle cx="298" cy="95" r="24" fill="#111c32" stroke="${htLive ? '#f59e0b' : '#475569'}" stroke-width="2.2"/>
          <text x="298" y="99" class="svg-label-bold" fill="#fbbf24">11kV</text>
          <circle cx="332" cy="95" r="24" fill="#111c32" stroke="${htLive ? '#10b981' : '#475569'}" stroke-width="2.2"/>
          <text x="332" y="99" class="svg-label-bold" fill="#34d399">415V</text>
          <text x="315" y="58" class="svg-label-bold" fill="#e2e8f0">500 kVA (&Delta;-Y)</text>
          <text x="315" y="136" class="svg-label" fill="#94a3b8">Load: ${loadPct}% · ${tempC}°C</text>

          ${wireSync('M 356 95 L 408 95', htLive ? (ltLive ? 'live' : 'standby') : 'off')}

          <!-- LT Main ACB (800A) -->
          <rect x="408" y="68" width="78" height="54" rx="8" fill="#060b14" stroke="${ltLive ? '#10b981' : '#475569'}" stroke-width="2"/>
          <text x="447" y="88" class="svg-label-bold" fill="${ltLive ? '#34d399' : '#94a3b8'}">LT ACB</text>
          <text x="447" y="106" class="svg-label">${ltLive ? '800A ON' : 'OPEN'}</text>

          ${wireSync('M 486 95 L 552 95', ltLive ? 'live' : 'off')}

          <!-- 415V LT Busbar -->
          <line x1="552" y1="36" x2="552" y2="176" stroke="${ltLive ? '#10b981' : '#475569'}" stroke-width="5" stroke-linecap="round"/>
          <text x="552" y="24" class="svg-label-bold" fill="${ltLive ? '#34d399' : '#94a3b8'}">415V LT BUS</text>

          <!-- Factory Feeder Output -->
          ${wireSync('M 552 64 L 594 64', ltLive ? 'live' : 'off')}
          <rect x="594" y="42" width="74" height="44" rx="7" fill="#111c32" stroke="${ltLive ? '#10b981' : '#334155'}" stroke-width="1.8"/>
          <text x="631" y="62" class="svg-label-bold" fill="#e2e8f0">FACTORY</text>
          <text x="631" y="76" class="svg-label" fill="#34d399">${activeKw} kW</text>

          <!-- PFI Capacitor Bank Branch -->
          ${wireSync('M 552 146 L 594 146', ltLive && sub.pfiOn ? 'neutral-live' : 'off')}
          <rect x="594" y="124" width="74" height="44" rx="7" fill="#111c32" stroke="${ltLive && sub.pfiOn ? '#38bdf8' : '#334155'}" stroke-width="1.8"/>
          <text x="631" y="144" class="svg-label-bold" fill="${ltLive && sub.pfiOn ? '#38bdf8' : '#94a3b8'}">PFI BANK</text>
          <text x="631" y="158" class="svg-label">${sub.pfiOn ? 'PF 0.98' : 'OFF'}</text>
        </svg>
      `;

      if (sub.fault) {
        sEls.banner.className = 'status-banner fault';
        sEls.text.textContent = '11kV OVERCURRENT FAULT — Protection Relay tripped 11kV VCB instantaneously to protect 500 kVA Transformer!';
        sEls.right.textContent = 'FAULT: VCB TRIP';
        sEls.state.className = 'canvas-state is-fault'; sEls.state.textContent = 'HT FAULT · SUBSTATION ISOLATED';
        sEls.flow.className = 'flow-terminal fault'; sEls.flow.textContent = 'TRIP LOG: 50/51 Overcurrent Relay opened 11kV VCB. Clear fault and press Reset.';
        sEls.icon.className = 'motor-rotor fault'; sEls.badge.className = 'motor-badge fault'; sEls.badge.textContent = 'TRIP';
      } else if (ltLive) {
        sEls.banner.className = 'status-banner running';
        sEls.text.textContent = sub.pfiOn
          ? `PFI BANK ACTIVE — Power Factor improved 0.78 → 0.98! LT Current dropped to ${Math.round(ltAmp)} A (Lower losses & zero penalty!).`
          : `SUBSTATION ONLINE — 11kV/415V feeding ${activeKw} kW at PF 0.78 (${Math.round(ltAmp)} A). Turn ON PFI Bank to see current drop!`;
        sEls.right.textContent = `PF: ${pf.toFixed(2)} · ${Math.round(ltAmp)} A`;
        sEls.state.className = 'canvas-state is-live'; sEls.state.textContent = `HT: 11kV LIVE · LT: 415V (${Math.round(kva)} kVA)`;
        sEls.flow.className = 'flow-terminal';
        sEls.flow.textContent = `FORMULA: S = ${activeKw}kW / ${pf.toFixed(2)} = ${Math.round(kva)} kVA | I_LT = (${Math.round(kva)}×1000) / (√3 × 415V) = ${Math.round(ltAmp)} A`;
        sEls.icon.className = 'motor-rotor running'; sEls.badge.className = 'motor-badge run'; sEls.badge.textContent = 'LIVE';
      } else {
        sEls.banner.className = 'status-banner standby';
        sEls.text.textContent = htLive ? 'TRANSFORMER ENERGIZED (NO LOAD) — Close LT ACB (800A) to feed Factory Bus.' : 'SUBSTATION ISOLATED — Close 11kV VCB to energize Transformer.';
        sEls.right.textContent = 'LT BUS: OFF';
        sEls.state.className = 'canvas-state'; sEls.state.textContent = htLive ? 'HT LIVE · LT ACB OPEN' : 'SUBSTATION DE-ENERGIZED';
        sEls.flow.className = 'flow-terminal standby'; sEls.flow.textContent = 'SWITCHGEAR STANDBY: Close both 11kV VCB and LT ACB for full operation.';
        sEls.icon.className = 'motor-rotor'; sEls.badge.className = 'motor-badge'; sEls.badge.textContent = 'OFF';
      }
      sEls.spec.textContent = `11kV / 415V · Load: ${loadPct}% · Oil Temp: ${tempC}°C`;
    }

    sEls.btnVcb.addEventListener('click', () => { if (!sub.fault) { sub.vcbClosed = !sub.vcbClosed; renderSub(); } });
    sEls.btnAcb.addEventListener('click', () => { sub.acbClosed = !sub.acbClosed; renderSub(); });
    sEls.btnPfi.addEventListener('click', () => { sub.pfiOn = !sub.pfiOn; renderSub(); });
    sEls.btnFault.addEventListener('click', () => { sub.fault = !sub.fault; if (sub.fault) sub.vcbClosed = false; renderSub(); });
    sEls.slider.addEventListener('input', (e) => { sub.loadKw = Number(e.target.value); renderSub(); });
    sEls.btnReset.addEventListener('click', () => { sub.vcbClosed = true; sub.acbClosed = true; sub.pfiOn = false; sub.fault = false; sub.loadKw = 250; sEls.slider.value = 250; renderSub(); });
    renderSub();
  }

  // ==========================================================================
  // MODULE 09: 5 kW HYBRID SOLAR PV + MPPT + NET METERING SIMULATOR
  // ==========================================================================
  const sol = { sunPct: 80, loadKw: 2.2, gridOn: true, batSoc: 82 };
  const pEls = {
    svg: document.getElementById('solSvg'),
    banner: document.getElementById('solBanner'),
    text: document.getElementById('solText'),
    right: document.getElementById('solRight'),
    state: document.getElementById('solCanvasState'),
    flow: document.getElementById('solFlow'),
    dispPv: document.getElementById('solDispPv'),
    dispLoad: document.getElementById('solDispLoad'),
    dispBat: document.getElementById('solDispBat'),
    dispNet: document.getElementById('solDispNet'),
    sunSlider: document.getElementById('solSunSlider'),
    sunVal: document.getElementById('solSunVal'),
    loadSlider: document.getElementById('solLoadSlider'),
    loadVal: document.getElementById('solLoadVal'),
    btnGrid: document.getElementById('btnSolGrid'),
    btnReset: document.getElementById('solResetBtn'),
    icon: document.getElementById('solIcon'),
    spec: document.getElementById('solSpec'),
    badge: document.getElementById('solBadge')
  };

  if (pEls.svg) {
    function renderSolar() {
      const pvKw = Number((5.0 * (sol.sunPct / 100)).toFixed(1));
      const invOutKw = Number((pvKw * 0.96).toFixed(1));
      const diff = Number((invOutKw - sol.loadKw).toFixed(1)); // >0 Export, <0 Import/Battery
      const exporting = diff > 0.05 && sol.gridOn;
      const importing = diff < -0.05 && sol.gridOn && sol.batSoc <= 20;
      const batDischarging = diff < -0.05 && sol.batSoc > 20;

      pEls.dispPv.textContent = `${pvKw.toFixed(1)} kW`;
      pEls.dispLoad.textContent = `${sol.loadKw.toFixed(1)} kW`;
      pEls.dispBat.textContent = `${Math.round(sol.batSoc)}%`;
      pEls.dispNet.textContent = sol.gridOn ? (exporting ? `+${diff.toFixed(1)} kW` : (importing ? `${diff.toFixed(1)} kW` : '0.0 kW')) : 'ISLAND';
      pEls.dispNet.style.color = exporting ? '#34d399' : (importing ? '#fbbf24' : '#38bdf8');

      const skyWord = sol.sunPct >= 70 ? 'Sunny' : (sol.sunPct >= 30 ? 'Cloudy' : 'Night');
      pEls.sunVal.textContent = `${sol.sunPct}% (${skyWord})`;
      pEls.loadVal.textContent = `${sol.loadKw.toFixed(1)} kW`;
      pEls.btnGrid.textContent = `Utility Grid Net Meter: ${sol.gridOn ? 'CONNECTED' : 'OFF-GRID (ISLAND)'}`;
      pEls.btnGrid.className = `ctrl-btn ${sol.gridOn ? 'btn-start' : 'btn-amber active'}`;

      pEls.svg.innerHTML = `
        <svg viewBox="0 0 680 205" xmlns="http://www.w3.org/2000/svg">
          <!-- Glowing Sun -->
          <circle cx="56" cy="34" r="${(10 + sol.sunPct * 0.1).toFixed(1)}" fill="#facc15" opacity="${(0.15 + sol.sunPct / 115).toFixed(2)}"/>
          <text x="115" y="38" class="svg-label" fill="#fde047">${sol.sunPct}% Sun</text>

          <!-- Solar PV Array -->
          <rect x="18" y="68" width="110" height="58" rx="8" fill="#111c32" stroke="${pvKw > 0.2 ? '#10b981' : '#475569'}" stroke-width="2"/>
          <text x="73" y="92" class="svg-label-bold" fill="${pvKw > 0.2 ? '#34d399' : '#94a3b8'}">5 kW PV ARRAY</text>
          <text x="73" y="110" class="svg-label" fill="#fde047">${pvKw.toFixed(1)} kW DC</text>

          ${wireSync('M 128 97 L 182 97', pvKw > 0.2 ? 'live' : 'off')}

          <!-- MPPT + Hybrid Inverter -->
          <rect x="182" y="56" width="136" height="82" rx="10" fill="#060b14" stroke="#38bdf8" stroke-width="2"/>
          <text x="250" y="80" class="svg-label-bold" fill="#38bdf8">MPPT + INVERTER</text>
          <text x="250" y="98" class="svg-label" fill="#e2e8f0">DC &rarr; 230V AC (96%)</text>
          <text x="250" y="116" class="svg-label" fill="#34d399">Out: ${invOutKw.toFixed(1)} kW</text>

          <!-- Battery Bank (Below Inverter) -->
          ${wireSync('M 250 138 L 250 162', batDischarging ? 'standby' : (pvKw > sol.loadKw ? 'live' : 'off'))}
          <rect x="190" y="162" width="120" height="34" rx="7" fill="#111c32" stroke="${sol.batSoc > 25 ? '#10b981' : '#ef4444'}" stroke-width="1.8"/>
          <text x="250" y="183" class="svg-label-bold" fill="${sol.batSoc > 25 ? '#34d399' : '#f87171'}">BATTERY: ${Math.round(sol.batSoc)}%</text>

          <!-- Inverter -> Building Load (Top Right) -->
          ${wireSync('M 318 82 L 485 82', 'live')}
          <rect x="485" y="56" width="175" height="52" rx="9" fill="#111c32" stroke="#10b981" stroke-width="2"/>
          <text x="572" y="78" class="svg-label-bold" fill="#f8fafc">BUILDING AC LOAD</text>
          <text x="572" y="95" class="svg-label" fill="#34d399">${sol.loadKw.toFixed(1)} kW · 230V 50Hz</text>

          <!-- Inverter <-> Net Meter <-> Grid (Bottom Right) -->
          ${wireSync('M 318 118 L 485 154', exporting ? 'live' : (importing ? 'standby' : 'off'))}
          <rect x="485" y="130" width="175" height="52" rx="9" fill="#111c32" stroke="${sol.gridOn ? '#38bdf8' : '#475569'}" stroke-width="2"/>
          <text x="572" y="152" class="svg-label-bold" fill="#38bdf8">NET METER &amp; GRID</text>
          <text x="572" y="169" class="svg-label" fill="${exporting ? '#34d399' : '#fbbf24'}">${!sol.gridOn ? 'OFF-GRID MODE' : (exporting ? `EXPORT +${diff.toFixed(1)} kW` : (importing ? `IMPORT ${Math.abs(diff).toFixed(1)} kW` : 'BALANCED 0 kW'))}</text>
        </svg>
      `;

      if (exporting) {
        pEls.banner.className = 'status-banner running';
        pEls.text.textContent = `SOLAR SURPLUS — Powering ${sol.loadKw.toFixed(1)} kW load 100% + Exporting +${diff.toFixed(1)} kW to Utility Grid via Net Meter!`;
        pEls.right.textContent = `EXPORT: +${diff.toFixed(1)} kW`;
        pEls.state.className = 'canvas-state is-live'; pEls.state.textContent = `SOLAR: ${pvKw.toFixed(1)} kW · EXPORTING SURPLUS`;
        pEls.flow.className = 'flow-terminal'; pEls.flow.textContent = `NET METER: PV (${invOutKw}kW) > Load (${sol.loadKw}kW) → Charging Battery & Exporting +${diff.toFixed(1)} kW to Grid!`;
        pEls.badge.className = 'motor-badge run'; pEls.badge.textContent = 'EXPORT';
      } else if (batDischarging) {
        pEls.banner.className = 'status-banner standby';
        pEls.text.textContent = `LOW SUNLIGHT — Hybrid Inverter automatically supplementing ${Math.abs(diff).toFixed(1)} kW from Battery Bank (${Math.round(sol.batSoc)}% SOC)!`;
        pEls.right.textContent = 'BATTERY BACKUP';
        pEls.state.className = 'canvas-state'; pEls.state.textContent = `BATTERY ASSIST · SOC ${Math.round(sol.batSoc)}%`;
        pEls.flow.className = 'flow-terminal standby'; pEls.flow.textContent = `HYBRID DISCHARGE: PV (${invOutKw}kW) + Battery (${Math.abs(diff).toFixed(1)}kW) → Load (${sol.loadKw}kW) with zero outage!`;
        pEls.badge.className = 'motor-badge'; pEls.badge.textContent = 'BATTERY';
      } else {
        pEls.banner.className = 'status-banner standby';
        pEls.text.textContent = `GRID IMPORT — Solar & Battery low; drawing ${Math.abs(diff).toFixed(1)} kW seamlessly from Utility Grid.`;
        pEls.right.textContent = `IMPORT: ${Math.abs(diff).toFixed(1)} kW`;
        pEls.state.className = 'canvas-state'; pEls.state.textContent = 'GRID SUPPORT ACTIVE';
        pEls.flow.className = 'flow-terminal standby'; pEls.flow.textContent = `NET METER IMPORT: Drawing ${Math.abs(diff).toFixed(1)} kW from Grid to supply ${sol.loadKw} kW Load.`;
        pEls.badge.className = 'motor-badge'; pEls.badge.textContent = 'IMPORT';
      }
    }

    setInterval(() => {
      const pvKw = 5.0 * (sol.sunPct / 100) * 0.96;
      if (pvKw > sol.loadKw) sol.batSoc = Math.min(100, sol.batSoc + 0.35);
      else if (pvKw < sol.loadKw) sol.batSoc = Math.max(15, sol.batSoc - 0.45);
      renderSolar();
    }, 600);

    pEls.sunSlider.addEventListener('input', (e) => { sol.sunPct = Number(e.target.value); renderSolar(); });
    pEls.loadSlider.addEventListener('input', (e) => { sol.loadKw = Number(e.target.value); renderSolar(); });
    pEls.btnGrid.addEventListener('click', () => { sol.gridOn = !sol.gridOn; renderSolar(); });
    pEls.btnReset.addEventListener('click', () => { sol.sunPct = 80; sol.loadKw = 2.2; sol.gridOn = true; sol.batSoc = 82; pEls.sunSlider.value = 80; pEls.loadSlider.value = 2.2; renderSolar(); });
    renderSolar();
  }
})();

