// ============================================================================
// MODULE 4: VFD (VARIABLE FREQUENCY DRIVE) REAL-TIME SIMULATOR
// ============================================================================
(function () {
  const vfd = {
    mode: 'STOP', // 'FWD' | 'REV' | 'STOP' | 'FAULT'
    targetHz: 35,
    actualHz: 0,
    poles: 4,
    phaseAngle: 0,
    rotorDeg: 0
  };

  const els = {
    svg: document.getElementById('vfdSvgContainer'),
    banner: document.getElementById('vfdStatusBanner'),
    statusText: document.getElementById('vfdStatusText'),
    statusRight: document.getElementById('vfdStatusRight'),
    canvasState: document.getElementById('vfdCanvasState'),
    flowBox: document.getElementById('vfdFlowBox'),
    dispHz: document.getElementById('vfdDispHz'),
    dispRpm: document.getElementById('vfdDispRpm'),
    dispVolt: document.getElementById('vfdDispVolt'),
    dispAmp: document.getElementById('vfdDispAmp'),
    btnFwd: document.getElementById('btnVfdFwd'),
    btnStop: document.getElementById('btnVfdStop'),
    btnRev: document.getElementById('btnVfdRev'),
    btnFault: document.getElementById('btnVfdFault'),
    btnReset: document.getElementById('vfdResetBtn'),
    slider: document.getElementById('vfdFreqSlider'),
    freqVal: document.getElementById('vfdFreqTargetVal'),
    poleVal: document.getElementById('vfdPoleVal'),
    poleBtns: document.querySelectorAll('#vfdPoleButtons [data-poles]'),
    rotor: document.getElementById('vfdMotorRotor'),
    spec: document.getElementById('vfdMotorSpec'),
    badge: document.getElementById('vfdMotorBadge')
  };

  function buildSinePath(amp, freqCycles, phaseOffset, yCenter) {
    let d = '';
    const startX = 285;
    const width = 365;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + t * width;
      const y = yCenter - Math.sin(t * Math.PI * 2 * freqCycles + phaseOffset) * amp;
      d += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return d;
  }

  function render() {
    const running = (vfd.mode === 'FWD' || vfd.mode === 'REV') && vfd.actualHz > 0.1;
    const fault = vfd.mode === 'FAULT';
    const rpm = Math.round((120 * vfd.actualHz) / vfd.poles);
    const volts = Math.round((vfd.actualHz / 50) * 415);
    const amps = vfd.actualHz > 0.1 ? (1.8 + (vfd.actualHz / 50) * 6.4).toFixed(1) : '0.0';

    els.dispHz.textContent = `${vfd.actualHz.toFixed(1)} Hz`;
    els.dispRpm.textContent = `${rpm} RPM`;
    els.dispVolt.textContent = `${volts} V`;
    els.dispAmp.textContent = `${amps} A`;

    const ampPx = (vfd.actualHz / 50) * 42;
    const cycles = Math.max(0.8, (vfd.actualHz / 50) * 3.5);
    const dirSign = vfd.mode === 'REV' ? -1 : 1;

    const uPath = buildSinePath(ampPx, cycles, vfd.phaseAngle * dirSign, 115);
    const vPath = buildSinePath(ampPx, cycles, vfd.phaseAngle * dirSign + (2 * Math.PI) / 3, 115);
    const wPath = buildSinePath(ampPx, cycles, vfd.phaseAngle * dirSign + (4 * Math.PI) / 3, 115);

    els.svg.innerHTML = `
      <svg viewBox="0 0 680 215" xmlns="http://www.w3.org/2000/svg">
        <!-- VFD Internal Block Diagram (Left Side) -->
        <rect x="18" y="34" width="70" height="54" rx="8" fill="#111c32" stroke="#f59e0b" stroke-width="1.8"/>
        <text x="53" y="57" class="svg-label-bold" fill="#fbbf24">Rectifier</text>
        <text x="53" y="72" class="svg-label">AC &rarr; DC</text>

        <line x1="88" y1="61" x2="108" y2="61" stroke="${fault ? '#ef4444' : '#f59e0b'}" stroke-width="2.5"/>

        <rect x="108" y="34" width="62" height="54" rx="8" fill="#111c32" stroke="${fault ? '#ef4444' : '#38bdf8'}" stroke-width="1.8"/>
        <text x="139" y="57" class="svg-label-bold" fill="#38bdf8">DC Bus</text>
        <text x="139" y="72" class="svg-label">580V DC</text>

        <line x1="170" y1="61" x2="190" y2="61" stroke="${running ? '#10b981' : '#475569'}" stroke-width="2.5"/>

        <rect x="190" y="34" width="76" height="54" rx="8" fill="#111c32" stroke="${running ? '#10b981' : '#475569'}" stroke-width="1.8"/>
        <text x="228" y="57" class="svg-label-bold" fill="${running ? '#34d399' : '#94a3b8'}">IGBT PWM</text>
        <text x="228" y="72" class="svg-label">DC &rarr; V/f AC</text>

        <!-- Rotating Motor Shaft Graphic -->
        <g transform="translate(140, 152)">
          <circle cx="0" cy="0" r="38" fill="#0f172a" stroke="${running ? '#10b981' : (fault ? '#ef4444' : '#334155')}" stroke-width="3"/>
          <g transform="rotate(${vfd.rotorDeg.toFixed(1)})">
            <line x1="-26" y1="0" x2="26" y2="0" stroke="${running ? '#34d399' : '#64748b'}" stroke-width="4" stroke-linecap="round"/>
            <line x1="0" y1="-26" x2="0" y2="26" stroke="${running ? '#34d399' : '#64748b'}" stroke-width="4" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="9" fill="#1e293b" stroke="#e2e8f0" stroke-width="2"/>
          </g>
          <text x="0" y="53" class="svg-label" fill="${running ? '#34d399' : '#94a3b8'}">${vfd.mode === 'REV' ? 'CCW' : (vfd.mode === 'FWD' ? 'CW' : 'IDLE')} &middot; ${rpm} RPM</text>
        </g>

        <!-- Live 3-Phase Oscilloscope (Right Side) -->
        <rect x="280" y="26" width="376" height="174" rx="10" fill="#060b14" stroke="#1e293b" stroke-width="1.5"/>
        <line x1="280" y1="115" x2="656" y2="115" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="468" y="45" class="svg-label" fill="#94a3b8">LIVE 3-PHASE INVERTER OUTPUT WAVEFORM (${vfd.actualHz.toFixed(1)} Hz / ${volts}V)</text>
        ${vfd.actualHz > 0.2 ? `
          <path d="${uPath}" fill="none" stroke="#10b981" stroke-width="2.4"/>
          <path d="${vPath}" fill="none" stroke="#f59e0b" stroke-width="2.2" opacity="0.85"/>
          <path d="${wPath}" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.85"/>
        ` : `<text x="468" y="120" class="svg-label" fill="#475569">0.0 Hz — INVERTER OUTPUT OFF</text>`}
      </svg>
    `;

    // Sync rotor icon in right control panel
    els.rotor.style.transform = `rotate(${vfd.rotorDeg.toFixed(1)}deg)`;
    els.rotor.className = `motor-rotor ${running ? 'running' : (fault ? 'fault' : '')}`;

    if (fault) {
      els.banner.className = 'status-banner fault';
      els.statusText.textContent = 'VFD FAULT [OC-01] — Overcurrent Trip! IGBT Inverter shut down to protect motor.';
      els.canvasState.className = 'canvas-state is-fault';
      els.canvasState.textContent = 'DRIVE: FAULT (OVERCURRENT)';
      els.flowBox.className = 'flow-terminal fault';
      els.flowBox.textContent = 'FAULT CODE OC-01: Output current exceeded 150% rated limit. Press Reset to clear drive fault.';
      els.spec.textContent = 'FAULT TRIP · 0 RPM · Reset Required';
      els.badge.className = 'motor-badge fault';
      els.badge.textContent = 'FAULT';
    } else if (vfd.mode === 'FWD' || vfd.mode === 'REV') {
      els.banner.className = 'status-banner running';
      els.statusText.textContent = `VFD RUNNING (${vfd.mode}) — Ramping smoothly to ${vfd.targetHz.toFixed(1)} Hz (${rpm} RPM).`;
      els.canvasState.className = 'canvas-state is-live';
      els.canvasState.textContent = `DRIVE: ${vfd.mode} (${vfd.actualHz.toFixed(1)} Hz)`;
      els.flowBox.className = 'flow-terminal';
      els.flowBox.textContent = `Ns = (120 × ${vfd.actualHz.toFixed(1)} Hz) / ${vfd.poles} Poles = ${rpm} RPM | V/f = ${volts}V / ${vfd.actualHz.toFixed(1)}Hz ≈ 8.3 V/Hz`;
      els.spec.textContent = `${vfd.mode} · ${rpm} RPM · ${volts}V AC`;
      els.badge.className = 'motor-badge run';
      els.badge.textContent = vfd.mode;
    } else {
      els.banner.className = 'status-banner standby';
      els.statusText.textContent = vfd.actualHz > 0.2
        ? `DECELERATING TO STOP — Soft ramp down (${vfd.actualHz.toFixed(1)} Hz)...`
        : 'VFD READY — Set Target Frequency (Hz) and press RUN FWD or RUN REV.';
      els.canvasState.className = 'canvas-state';
      els.canvasState.textContent = `DRIVE: READY (${vfd.actualHz.toFixed(1)} Hz)`;
      els.flowBox.className = 'flow-terminal standby';
      els.flowBox.textContent = `FORMULA: Ns = (120 × f) / P | Target Setpoint: ${vfd.targetHz.toFixed(1)} Hz (${Math.round((120 * vfd.targetHz) / vfd.poles)} RPM)`;
      els.spec.textContent = vfd.actualHz > 0.2 ? `DECEL · ${rpm} RPM` : 'STOPPED · 0 RPM · Soft Start Ready';
      els.badge.className = 'motor-badge';
      els.badge.textContent = vfd.actualHz > 0.2 ? 'DECEL' : 'READY';
    }
  }

  // Smooth 30fps animation loop for VFD ramping & rotor spinning
  setInterval(() => {
    const prevHz = vfd.actualHz;
    const goal = (vfd.mode === 'FWD' || vfd.mode === 'REV') ? vfd.targetHz : 0;
    const rampRate = 0.85; // Hz per frame (~25 Hz/sec smooth visible ramp)
    if (Math.abs(vfd.actualHz - goal) <= rampRate) {
      vfd.actualHz = goal;
    } else if (vfd.actualHz < goal) {
      vfd.actualHz += rampRate;
    } else {
      vfd.actualHz -= rampRate;
    }

    if (vfd.actualHz > 0.05) {
      const dir = vfd.mode === 'REV' ? -1 : 1;
      vfd.phaseAngle = (vfd.phaseAngle + 0.16) % (Math.PI * 2);
      vfd.rotorDeg = (vfd.rotorDeg + dir * (vfd.actualHz * 0.42)) % 360;
      render();
    } else if (prevHz > 0) {
      // Final clean render when decelerating to exact 0.0 Hz
      render();
    }
  }, 35);

  els.btnFwd.addEventListener('click', () => { if (vfd.mode !== 'FAULT') { vfd.mode = 'FWD'; render(); } });
  els.btnRev.addEventListener('click', () => { if (vfd.mode !== 'FAULT') { vfd.mode = 'REV'; render(); } });
  els.btnStop.addEventListener('click', () => { if (vfd.mode !== 'FAULT') { vfd.mode = 'STOP'; render(); } });
  els.btnFault.addEventListener('click', () => { vfd.mode = 'FAULT'; vfd.actualHz = 0; render(); });
  els.btnReset.addEventListener('click', () => {
    vfd.mode = 'STOP';
    vfd.actualHz = 0;
    vfd.targetHz = 35;
    els.slider.value = 35;
    els.freqVal.textContent = '35.0 Hz';
    render();
  });

  els.slider.addEventListener('input', (e) => {
    vfd.targetHz = Number(e.target.value);
    els.freqVal.textContent = `${vfd.targetHz.toFixed(1)} Hz`;
    render();
  });

  els.poleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      els.poleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      vfd.poles = Number(btn.getAttribute('data-poles'));
      const maxRpm = Math.round((120 * 50) / vfd.poles);
      els.poleVal.textContent = `${vfd.poles}-Pole (${maxRpm} RPM @ 50Hz)`;
      render();
    });
  });

  render();
})();

