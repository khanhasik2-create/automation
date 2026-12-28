// ============================================================================
// SHERPUR POLYTECHNIC INSTITUTE — 5-MEMBER GROUP PRESENTATION DECK (23 SLIDES)
// Slide 0: Institute Cover + 5 Members Side-by-Side
// Slides 1–20: 5 Members x 4 Detailed Slides (with Presenter Handoff Alerts)
// Slides 21–22: Future Unique Project (Plan, Flowchart & Live SCADA Simulation)
// ============================================================================
(function () {
  const CFG = window.getSpiConfig ? window.getSpiConfig() : window.SPI_DEFAULT_CONFIG;
  const INSTITUTE = CFG.institute;
  const DEPARTMENT = CFG.department;
  const SESSION = CFG.session;

  // Hide Developer Intro Popup immediately if disabled from /admin
  if (CFG.showDevPopup === false) {
    const devPop = document.getElementById('devPopupOverlay');
    if (devPop) devPop.classList.add('hidden');
  }

  const TOPIC_KEYS = ['house', 'motor', 'relay', 'vfd', 'plc'];

  function findMember(memberId) {
    return CFG.members.find(m => m.id === memberId) || CFG.members[0];
  }

  // Build resolved 5 sections (slot order & assigned member controlled by /admin!)
  const SECTIONS = CFG.topics.map((t, slotIdx) => {
    const m = findMember(t.memberId);
    return {
      slotIdx,
      slotNum: slotIdx + 1,
      topic: t,
      member: m,
      // Each section = 1 Personal Intro + 1 Topic Hardware Intro + 4 Technical Slides = 6 slides
      startIndex: 1 + slotIdx * 6,
      slideRange: `Slides ${slotIdx * 4 + 1}–${slotIdx * 4 + 4}`
    };
  });

  // 20 Detailed Slides (4 per Member) — Each with simple How It Works & Real-Life Example
  const SLIDES_DATA = [
    // --- MEMBER 1 (Slides 1-4): House Wiring & Safety ---
    {
      member: 0, num: 1, tag: 'Slide 01 · Attachment Intro',
      title: '3-Month Industrial Attachment Overview & Safety',
      subtitle: 'Objectives, industrial training roadmap, and electrical workshop safety discipline.',
      cards: [
        { h: 'Training Overview', list: ['3-Month practical Industrial Attachment focused on Electrical & Industrial Automation.', 'Hands-on wiring from domestic distribution boards to industrial PLC/HMI panels.', 'Real-world troubleshooting, panel assembly, testing, and safety compliance.'] },
        { h: 'Electrical Workshop Safety Rules', list: ['Always isolate upstream MCB/MCCB and verify 0V with a multimeter before touching conductors.', 'Use insulated tools, safety shoes, and never bypass RCCB or Earth (PE) protection.', 'Follow Lockout/Tagout (LOTO) discipline when servicing 415V 3-phase motor panels.'] }
      ],
      example: 'Before repairing a factory motor panel, the technician turns OFF the main breaker, puts a padlock (LOTO) on it, and verifies 0V with a multimeter so nobody can accidentally switch power back ON.'
    },
    {
      member: 0, num: 2, tag: 'Slide 02 · Domestic Wiring',
      title: 'Single-Phase House Wiring, Color Codes & Cable Sizing',
      subtitle: 'Standard 230V AC 50Hz conductor identification and parallel load distribution.',
      cards: [
        { h: 'Conductor Color Standards', list: ['Phase / Live (Red / Brown): Carries 230V AC through breakers and control switches.', 'Neutral (Blue / Black): Return path near 0V potential completing the circuit.', 'Earth / PE (Green / Yellow): Protective path grounding metallic appliance bodies.'] },
        { h: 'Parallel Wiring & Cable Selection', list: ['All domestic lights and sockets are wired in parallel so each load gets full 230V.', 'Lighting circuits: 1.5 mm² copper cable protected by 6A–10A B-Curve MCB.', 'Power sockets & AC loads: 2.5–4.0 mm² copper cable with 16A–20A C-Curve MCB.'] }
      ],
      example: 'In a bedroom, the fan and LED light are connected in parallel across Phase and Neutral — so if the LED bulb burns out, the ceiling fan still keeps running normally at full 230V.'
    },
    {
      member: 0, num: 3, tag: 'Slide 03 · Protection Devices',
      title: 'MCB, RCCB (30mA) & Earthing Protection Systems',
      subtitle: 'How modern distribution boards protect both electrical wiring and human life.',
      cards: [
        { h: 'MCB (Miniature Circuit Breaker)', list: ['Thermal bimetallic strip trips on sustained overload current.', 'Electromagnetic coil trips instantaneously during short-circuit faults.', 'Always connected strictly in series on the Phase (Live) conductor.'] },
        { h: 'RCCB / ELCB (Earth Leakage Protection)', list: ['Continuously compares Phase current vs Neutral return current via core-balance CT.', 'If imbalance ≥ 30mA occurs (human electric shock), it isolates both poles in <40ms.', 'Regular monthly check via the built-in Test (T) pushbutton ensures reliability.'] }
      ],
      example: 'If a wet washing machine leaks 30mA current to its metal body and a person touches it, the RCCB detects the Phase–Neutral imbalance and cuts power in under 40 milliseconds — saving a life.'
    },
    {
      member: 0, num: 4, tag: 'Slide 04 · Practical Circuit',
      title: 'Two-Way Staircase Switching & Distribution Layout',
      subtitle: 'Independent lamp control from two floors using SPDT switches and traveler wires.',
      cards: [
        { h: 'Two-Way Switching Principle', list: ['Uses two 3-terminal SPDT switches linked by two traveler conductors.', 'Switch S1 (Ground) common connects to Phase; S2 (1st Floor) common feeds the Lamp.', 'When both switches align on the same traveler (UP-UP or DOWN-DOWN), lamp turns ON.'] },
        { h: 'Live Demonstration Ready', list: ['Use the Live Simulator button below to test S1/S2 switching in real time.', 'Demonstrate live Earth Leakage (RCCB trip) and Short-Circuit (MCB trip) isolation.', 'Verify how Neutral return completes the 230V circuit safely.'] }
      ],
      example: 'At night, you turn ON the staircase light from the ground floor (S1), walk upstairs, and turn the exact same light OFF from the 1st floor (S2) without going back down.'
    },

    // --- MEMBER 2 (Slides 5-8): 3-Phase Motor Controlling ---
    {
      member: 1, num: 5, tag: 'Slide 05 · 3-Phase Motors',
      title: '3-Phase Induction Motor & 6-Terminal Box (U1–W2)',
      subtitle: 'Stator winding arrangement, Star vs Delta terminal links, and contactor basics.',
      cards: [
        { h: '6-Terminal Motor Junction Box', list: ['Three stator windings bring out 6 terminals: U1-U2, V1-V2, and W1-W2.', 'Star Link (Y): Horizontal brass bar shorts U2-V2-W2; each winding gets 240V (58%).', 'Delta Link (Δ): 3 vertical brass bars connect windings across full 415V line voltage.'] },
        { h: 'Magnetic Contactor & OLR Role', list: ['Magnetic Contactor uses low-power coil (A1-A2) to switch heavy 3-phase power poles.', 'Auxiliary NO/NC contacts enable holding latches, status lamps, and interlocking.', 'Overload Relay (OLR 95-96 NC) opens control circuit on motor overcurrent.'] }
      ],
      example: 'A magnetic contactor works like a heavy-duty remote switch: pressing a tiny 24V pushbutton energizes its coil, which magnetically pulls 3 thick copper blades closed to power a 415V factory motor.'
    },
    {
      member: 1, num: 6, tag: 'Slide 06 · DOL Starter',
      title: 'Direct-On-Line (DOL) Motor Starter & Latching',
      subtitle: 'Standard starter for motors up to 5 HP with holding contact and TON auto-off.',
      cards: [
        { h: 'Power & Control Circuit Flow', list: ['Power: L1-L2-L3 → 3-Pole MCB → KM1 Main Blades → OLR Heaters → Motor U1-V1-W1.', 'Control: +24V → Stop PB (NC) → OLR (95-96 NC) → Start PB (NO) → KM1 Coil.', 'Parallel KM1-NO auxiliary contact seals (latches) the circuit after releasing Start PB.'] },
        { h: 'Advantages & Limitations', list: ['Simple, compact, economical, and provides 100% full starting torque.', 'High starting inrush current (5× to 7× full-load current), so limited to smaller motors.', 'Includes optional TON Auto-Off timer for timed pump or fan runs.'] }
      ],
      example: 'A 2 HP workshop water pump uses a DOL starter: you press the Green Start PB for 1 second, and the KM1-NO holding contact keeps the pump running continuously until you press the Red Stop PB.'
    },
    {
      member: 1, num: 7, tag: 'Slide 07 · Forward / Reverse',
      title: 'Forward / Reverse Starter with Electrical Interlocking',
      subtitle: 'Safe bidirectional motor control via phase swapping and cross-wired NC interlocks.',
      cards: [
        { h: 'Phase Reversal Principle', list: ['Swapping any two supply phases (L1 ↔ L3) reverses the rotating magnetic field.', 'KM1 (FWD) feeds L1-L2-L3 (Clockwise); KM2 (REV) feeds L3-L2-L1 (Counter-Clockwise).', 'Used in cranes, hoists, elevators, conveyors, and industrial gates.'] },
        { h: 'Cross-Wired NC Electrical Interlock', list: ['KM2-NC is wired in series with KM1 coil; KM1-NC is wired in series with KM2 coil.', 'Makes energizing KM1 and KM2 simultaneously impossible — preventing a dead 415V short.', 'Operator must press STOP before changing rotation direction safely.'] }
      ],
      example: 'In a factory overhead crane, pressing Forward lifts the load UP (KM1) and pressing Reverse lowers it DOWN (KM2). Electrical interlocking ensures UP and DOWN can never turn ON together and cause a short circuit.'
    },
    {
      member: 1, num: 8, tag: 'Slide 08 · Star-Delta Starter',
      title: 'Automatic Star-Delta (Y-Δ) Motor Starter',
      subtitle: 'Reduced-current soft starting for heavy 3-phase motors (>5 HP) using 3 contactors.',
      cards: [
        { h: 'Two-Stage Automatic Sequence', list: ['Stage 1 (STAR): KM1 (Main) + KM2 (Star) close — winding voltage drops to 58%, cutting inrush current to 1/3 (33%).', 'Timer T1 counts 5–10s while motor accelerates smoothly to ~80% rated speed.', 'Stage 2 (DELTA): KM2 opens, KM3 (Delta) closes — motor runs at 100% full 415V torque.'] },
        { h: '6-Wire Direct Connection Rule', list: ['All brass terminal links must be REMOVED from the 6-terminal motor box.', '6 separate cables run from the panel: KM1→U1,V1,W1 and KM2/KM3→U2,V2,W2.', 'KM2-NC and KM3-NC interlocks guarantee Star opens before Delta closes.'] }
      ],
      example: 'Just like starting a car in 1st gear before shifting to top gear, a 20 HP rice-mill motor starts gently in STAR (33% current) for 5 seconds, then automatically shifts to DELTA for 100% full power.'
    },

    // --- MEMBER 3 (Slides 9-12): Relay Logic, ATS & Safety ---
    {
      member: 2, num: 9, tag: 'Slide 09 · Relay Basics',
      title: 'Electromagnetic Relay Construction & Self-Locking',
      subtitle: 'Control isolation, NO/NC changeover poles, and relay holding circuits.',
      cards: [
        { h: 'How an Industrial Relay Works', list: ['Energizing the coil creates a magnetic field that pulls the armature mechanically.', 'Common (COM) switches from Normally Closed (NC) to Normally Open (NO) contact.', 'Allows a low-voltage 24V DC control circuit to safely command 230V/415V loads.'] },
        { h: 'Self-Holding (Locking) Logic', list: ['Pressing momentary Start PB energizes Relay R1 coil.', 'R1-NO auxiliary contact wired in parallel with Start PB maintains coil power.', 'Pressing Stop PB (NC) breaks the holding path and unlocks the relay.'] }
      ],
      example: 'A 24V DC panel pushbutton safely turns ON a 230V cooling exhaust fan through an 8-pin relay — keeping the operator completely isolated from high voltage while the R1-NO latch keeps the fan ON.'
    },
    {
      member: 2, num: 10, tag: 'Slide 10 · Priority Interlock',
      title: 'Multi-Relay Priority Self-Interlocking Logic',
      subtitle: 'Coordinated group activation and automatic override cut-off using NC interlocks.',
      cards: [
        { h: '3-Relay Priority Operation', list: ['Pressing PB1 latches Relay R1, whose NO contact simultaneously energizes Relay R2.', 'Both R1 and R2 run together through closed R3-NC interlock contacts.', 'Pressing PB3 latches Priority Relay R3 — its R3-NC contacts immediately drop R1 & R2.'] },
        { h: 'Industrial Applications', list: ['Priority load shedding in factories when switching to emergency backup mode.', 'Sequential machine stages where an override process must halt upstream feeders.', 'Zero microcontroller needed — 100% hardwired fail-safe relay logic.'] }
      ],
      example: 'In a bottling plant, Relay R1 (Conveyor) and R2 (Filler) run together automatically; if the operator activates Priority Relay R3 (Cleaning Flush Mode), R3 immediately cuts off R1 & R2 so only R3 runs.'
    },
    {
      member: 2, num: 11, tag: 'Slide 11 · ATS Panel',
      title: 'ATS — Automatic Transfer Switch (Grid ↔ Generator)',
      subtitle: 'Uninterrupted factory power changeover with voltage sensing and 3s warm-up timer.',
      cards: [
        { h: 'Automatic Changeover Sequence', list: ['Normal: Utility Grid powers Factory Load Bus via KM_GRID; KM_GEN is interlocked open.', 'Grid Blackout: Voltage relay drops KM_GRID and triggers Standby Generator auto-crank.', 'After 3s warm-up stabilization, KM_GEN closes to restore 415V load power.'] },
        { h: 'Safety Interlocking & Return', list: ['Both electrical (NC contacts) and mechanical interlock bars prevent Grid-Generator collision.', 'When Utility Grid returns and stabilizes, KM_GEN opens first and KM_GRID takes back load.', 'Essential for hospitals, data centers, garments, and continuous manufacturing plants.'] }
      ],
      example: 'When utility electricity fails in a hospital ICU, the ATS panel automatically starts the diesel generator, waits 3 seconds for stable 415V, and transfers the load without any manual operator.'
    },
    {
      member: 2, num: 12, tag: 'Slide 12 · Safety & Alarm',
      title: 'Emergency Stop (E-Stop) & Fault Alarm Acknowledge',
      subtitle: 'Factory safety shutdown with latched fault lamp and buzzer silence relay.',
      cards: [
        { h: 'Fail-Safe E-Stop Architecture', list: ['Mushroom E-Stop uses Normally Closed (NC) contacts so a broken wire also trips safely.', 'Pressing E-Stop or detecting a Fault immediately stops the machine and latches Red Alarm.', 'Alarm Horn sounds continuously to alert floor operators of the trip condition.'] },
        { h: 'Buzzer Silence (Acknowledge) Logic', list: ['Pressing Acknowledge PB energizes R_ACK relay, opening R_ACK-NC to mute the loud horn.', 'Crucially, the Red Fault Lamp stays latched ON as a visual warning until cleared.', 'Only after resolving the fault and pressing Reset can the machine restart.'] }
      ],
      example: 'If a conveyor jams and an operator hits the Red Mushroom E-Stop, the belt stops instantly and the siren blasts. Pressing Acknowledge silences the siren while keeping the Red Lamp ON until the jam is cleared.'
    },

    // --- MEMBER 4 (Slides 13-16): Timers, Counters & VFD ---
    {
      member: 3, num: 13, tag: 'Slide 13 · 14-Pin Timer',
      title: '14-Pin Timer Relay Base (H3Y-4 / 4PDT) & On-Delay',
      subtitle: 'Standard 14-pin socket pinout, coil terminals, and timed relay control.',
      cards: [
        { h: '14-Pin Socket Pin Mapping', list: ['Coil Power Supply: Pin 13 (-) and Pin 14 (+).', '4 Common (COM) terminals: Pins 9, 10, 11, and 12.', '4 NC Contacts: Pins 1, 2, 3, 4 | 4 NO Contacts: Pins 5, 6, 7, 8.'] },
        { h: 'On-Delay (TON) Operation', list: ['When Coil (13–14) is energized, internal timer counts up to the dial preset.', 'During timing, COM stays connected to NC (1–4); upon Time-Up, all 4 poles snap to NO (5–8).', 'Combined with a latching relay & Start/Stop PB for delayed motor or heater startups.'] }
      ],
      example: 'In a factory compressor, when you press Start, the warning buzzer sounds immediately via NC pins while the 14-pin timer counts 5 seconds — then switches COM to NO to safely start the motor.'
    },
    {
      member: 3, num: 14, tag: 'Slide 14 · Traffic & Counter',
      title: 'Single-Line Traffic Light & 8-Pin Digital Counter Wiring',
      subtitle: 'Cascaded timer loops and 3-wire NPN proximity sensor counting systems.',
      cards: [
        { h: 'Single-Line Traffic Sequencer', list: ['3 cascaded timers loop continuously: T1 (RED 5s) → T2 (GREEN 5s) → T3 (YELLOW 2s).', 'Includes Night Caution Mode that disables Red/Green and pulses Yellow at 1 Hz.', 'Demonstrates sequential time-driven automation without complex controllers.'] },
        { h: '8-Pin Digital Preset Counter Base', list: ['Power: Pins 2 & 7 (220V AC) | Output Relay: Pin 8 (COM), Pin 5 (NC), Pin 6 (NO).', '3-Wire NPN Sensor: Brown (+12V Pin 4), Black (CP Count Input Pin 3), Blue (0V Pin 1).', 'When Count Value (CV) reaches Preset (PV), output switches 8-6 to stop/seal batch.'] }
      ],
      example: 'On a medicine packing conveyor, every bottle passing the NPN sensor sends 1 pulse to Pin 3 of the 8-pin counter; as soon as 10 bottles pass, the relay trips to stop the belt for carton sealing.'
    },
    {
      member: 3, num: 15, tag: 'Slide 15 · VFD Architecture',
      title: 'VFD (Variable Frequency Drive) Power Stages',
      subtitle: 'Converting fixed 50Hz AC into smooth variable-frequency 3-phase motor power.',
      cards: [
        { h: '3 Internal Power Electronics Stages', list: ['1. Rectifier Bridge: Converts 3-phase 415V 50Hz AC into pulsating DC.', '2. DC Bus Filter: High-capacity capacitors smooth DC voltage (~580V DC).', '3. IGBT PWM Inverter: Fast switching synthesizes variable-frequency 3-phase AC.'] },
        { h: 'Constant V/f Ratio Law', list: ['Motor flux stays constant only when Voltage scales proportionally with Frequency.', 'For 415V / 50Hz motors: V/f ratio = 8.3 V/Hz (e.g., at 25Hz, VFD outputs ~207V).', 'Prevents magnetic core saturation and overheating at low speeds.'] }
      ],
      example: 'A VFD works like a smart accelerator pedal for an AC motor: instead of running a fan only at 0% or 100%, it converts 50Hz grid power to DC and rebuilds clean 10Hz–50Hz AC to set any exact speed.'
    },
    {
      member: 3, num: 16, tag: 'Slide 16 · VFD Benefits',
      title: 'VFD Speed Control Formula, Soft Start & Energy Savings',
      subtitle: 'Precision RPM regulation, smooth acceleration ramps, and industrial ROI.',
      cards: [
        { h: 'Synchronous Speed Formula', list: ['Ns = (120 × f) / P — where f is VFD frequency (Hz) and P is motor poles (2, 4, 6).', 'A 4-pole motor runs at 1500 RPM at 50Hz, 750 RPM at 25Hz, and 300 RPM at 10Hz.', 'Instant electronic FWD/REV reversal without mechanical reversing contactors.'] },
        { h: 'Industrial Advantages', list: ['Soft Accel/Decel eliminates 6× starting inrush current and mechanical belt shock.', 'Saves 30–50% electrical energy on centrifugal pumps, blowers, and HVAC fans.', 'Built-in Overcurrent (OC), Overvoltage, and Thermal Overload diagnostics.'] }
      ],
      example: 'In a textile spinning mill, slowing a 1500 RPM exhaust blower down to 35 Hz (1050 RPM) during light load cuts electricity consumption by nearly 40% while eliminating belt-slip jerks.'
    },

    // --- MEMBER 5 (Slides 17-20): S7-1200 PLC & HMI SCADA ---
    {
      member: 4, num: 17, tag: 'Slide 17 · What is PLC & How It Works',
      title: 'PLC Introduction: How a Siemens S7-1200 PLC Works',
      subtitle: 'The industrial brain replacing bulky relay cabinets with fast software Ladder Logic.',
      cards: [
        { h: 'What is a PLC & How It Works (3-Step Scan)', list: ['1. Input Scan: Reads physical sensors & pushbuttons into Memory (%I0.0–%I0.7).', '2. Program Execution: Solves IEC 61131-3 Ladder Logic networks top-to-bottom in ~2ms.', '3. Output Update: Energizes real motors, valves & lamps (%Q0.0–%Q0.7) instantly.'] },
        { h: 'Why Factories Prefer PLC Over Relays', list: ['One compact S7-1200 replaces 50+ hardwired relays, timers, and mechanical counters.', 'Changing machine behavior takes 1 minute in TIA Portal software — zero rewiring!', 'Online Tag Table lets engineers watch live Inputs (%I), Outputs (%Q), and Memory (%M).'] }
      ],
      example: 'Think of a PLC like a super-fast automatic brain: Sensors are its eyes (%I), Ladder Logic is its thinking, and Motors/Valves are its hands (%Q) — checking and acting 500 times every single second!'
    },
    {
      member: 4, num: 18, tag: 'Slide 18 · Conveyor PLC+HMI',
      title: 'S7-1200 Conveyor Box Counter PLC & HMI SCADA',
      subtitle: 'Automated packaging line using CTU %DB1 counter and 1Hz full-batch alarm.',
      cards: [
        { h: '4-Network Ladder Program', list: ['NW1: Start (%I0.0) & Stop_OK (%I0.1) latch master RUN memory bit (%M10.0).', 'NW2: BELT (%Q0.0) runs whenever RUN is TRUE and BATCH_FULL (%M10.1) is FALSE.', 'NW3: Photo-Sensor (%I0.2) rising edge increments CTU %DB1 up to PV=5 → sets BATCH_FULL.'] },
        { h: '1Hz Alarm Beacon & HMI Control', list: ['NW4: Combines BATCH_FULL (%M10.1) with system clock CLK_1HZ (%M0.5) to flash LAMP (%Q0.1).', 'HMI displays live moving boxes, laser beam break, batch progress slots, and Reset PB.', 'Zero manual counting errors — automatic belt stop at exact batch preset.'] }
      ],
      example: 'In a biscuit factory, boxes move on a conveyor past a laser sensor (%I0.2); when the 5th box passes, the PLC automatically stops the belt (%Q0.0) and blinks a 1Hz Batch-Full beacon (%Q0.1).'
    },
    {
      member: 4, num: 19, tag: 'Slide 19 · Traffic & Tank PLC',
      title: 'PLC Traffic Light & Automated Water Tank Control',
      subtitle: 'Multi-timer sequencing and hysteresis level automation on S7-1200 + HMI.',
      cards: [
        { h: 'Single-Line Traffic Light PLC', list: ['Uses 3 IEC TON timers (%DB2, %DB3, %DB4) for RED (5s), GREEN (5s), YELLOW (2s).', 'Includes Night Blink override (%I0.2) for low-traffic caution flashing.', 'Live HMI shows real-time signal countdown and vehicle stop-line compliance.'] },
        { h: 'Water Tank Hysteresis Control', list: ['Low Level Probe (%I0.2 ≤20%) latches Fill Pump (%Q0.0) ON until High Probe (%I0.3 ≥85%).', 'Hysteresis band (20%–85%) prevents rapid pump chattering and extends motor life.', 'Full Indicator Lamp (%Q0.2) and Drain Valve (%Q0.1) monitored live on HMI.'] }
      ],
      example: 'For an overhead building water tank, the PLC turns the pump ON automatically when water drops to 20% and stops it at 85% — preventing dry-run damage and zero water overflow.'
    },
    {
      member: 4, num: 20, tag: 'Slide 20 · Conclusion',
      title: 'HMI SCADA Integration & Attachment Key Takeaways',
      subtitle: 'Summary of practical industrial automation skills gained during our 3-month attachment.',
      cards: [
        { h: 'Skills Mastered in 3 Months', list: ['Domestic safety wiring, MCB/RCCB fault protection, and distribution board assembly.', 'Full 3-phase motor control: DOL, Forward/Reverse, Star-Delta, and VFD speed drives.', 'Industrial relay interlocking, ATS panels, 14-pin timers, counters, and S7-1200 PLC/HMI.'] },
        { h: 'Future Innovation Project', list: ['Integrating Solar Priority, Zero-Downtime ATS, VFD, and S7-1200 PLC into one smart factory system.', 'Complete architecture flowchart and real-time SCADA simulation presented next.', 'Special thanks to Sherpur Polytechnic Institute faculty & our attachment instructors.'] }
      ],
      example: 'An HMI touchscreen acts as the operator dashboard — letting one engineer start, monitor, and troubleshoot an entire factory floor (motors, tanks, counters, alarms) from a single screen.'
    }
  ];

  // Detect Solo Presenter Mode via URL (?p=shoriful, ?p=parvez, ?p=mizanur, ...)
  const urlParams = new URLSearchParams(window.location.search);
  const soloParam = (urlParams.get('p') || '').trim().toLowerCase();
  const soloMember = CFG.members.find(m => m.slug.toLowerCase() === soloParam || m.id.toLowerCase() === soloParam) || null;
  const isSoloMode = !!soloMember;

  // Dynamic Handoff Boundaries in Full Group Mode:
  // Each section has 6 slides (1 Personal Intro + 1 Topic Hardware Intro + 4 Technical Slides)
  // End of section sIdx is at DOM index = 6 + sIdx * 6 (6, 12, 18, 24, 30)
  const HANDOFF_POINTS = {};
  if (!isSoloMode) {
    SECTIONS.forEach((sec, idx) => {
      const endDomIdx = 6 + idx * 6;
      if (idx < SECTIONS.length - 1) {
        const nextSec = SECTIONS[idx + 1];
        HANDOFF_POINTS[endDomIdx] = {
          label: `Presenter ${idx + 2} of ${SECTIONS.length}`,
          member: Object.assign({}, nextSec.member, { topic: nextSec.topic.title })
        };
      } else {
        HANDOFF_POINTS[endDomIdx] = {
          label: 'Final Showcase',
          member: {
            name: 'Future Unique Project',
            roll: 'Smart Solar-Grid Hybrid ATS + IoT PLC/VFD',
            phone: 'Team Innovation Proposal',
            initials: 'FP',
            photo: '',
            topic: 'Project Plan, System Flowchart & Live Real-Time Simulation'
          }
        };
      }
    });
  }

  function avatarContent(m) {
    return m.photo ? `<img src="${m.photo}" alt="${m.name}"/>` : m.initials;
  }

  function renderMemberIntroSlide(m, topic, slotNum, slideRange, isFirstVisible) {
    return `
      <section class="slide${isFirstVisible ? ' in-view' : ''}">
        <div class="slide-card intro-slide-card">
          <div class="intro-top-bar">
            <div class="intro-poly-brand">
              <div class="intro-poly-logo">
                <img src="assets/spi-logo.jpg" alt="${INSTITUTE}" />
              </div>
              <div>
                <div class="intro-poly-name">${INSTITUTE}</div>
                <div class="intro-poly-dept">${DEPARTMENT} &middot; ${SESSION}</div>
              </div>
            </div>
            <span class="pres-inst-pill">Presenter 0${slotNum}</span>
          </div>

          <div class="intro-split">
            <div class="intro-photo-col">
              <div class="intro-photo-frame">
                <div class="intro-photo-inner">${avatarContent(m)}</div>
              </div>
              <span class="intro-presenter-pill">Presenter 0${slotNum} of 05</span>
            </div>

            <div class="intro-info-col">
              <div class="section-tag" style="align-self:flex-start;">Presenter Introduction</div>
              <h2 class="intro-name">${m.name}</h2>

              <div class="intro-detail-grid">
                <div class="intro-detail-item">
                  <div class="intro-detail-lbl">Board Roll</div>
                  <div class="intro-detail-val">${m.roll}</div>
                </div>
                <div class="intro-detail-item">
                  <div class="intro-detail-lbl">${m.phone ? 'Contact' : 'Section'}</div>
                  <div class="intro-detail-val">${m.phone || slideRange}</div>
                </div>
                <div class="intro-detail-item">
                  <div class="intro-detail-lbl">Institute</div>
                  <div class="intro-detail-val">${INSTITUTE}</div>
                </div>
                <div class="intro-detail-item">
                  <div class="intro-detail-lbl">Department</div>
                  <div class="intro-detail-val">${DEPARTMENT}</div>
                </div>
              </div>

              <div class="intro-topic-box">
                <div class="intro-detail-lbl">Presentation Topic</div>
                <div class="intro-detail-val">${topic.title}</div>
              </div>
            </div>
          </div>

          <div class="pres-footer-bar">
            <span style="font-family:var(--font-mono);font-size:12px;color:#94a3b8;">${m.name} &middot; ${topic.title}</span>
            <button class="ctrl-btn btn-start" data-next-slide style="padding:9px 20px;font-size:13px;">Topic Introduction &darr;</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderTopicIntroSlide(m, topic, domIdx) {
    const info = topic.intro;
    return `
      <section class="slide">
        <div class="slide-card topic-intro-card">
          <div>
            <div class="pres-banner" style="margin-bottom:12px;">
              <div class="pres-left">
                <div class="pres-avatar-sm">${avatarContent(m)}</div>
                <div class="pres-info">
                  <h4>${m.name}</h4>
                  <div class="pres-meta"><strong>Roll: ${m.roll}</strong> &middot; Topic: ${topic.title}</div>
                </div>
              </div>
              <div class="pres-right">
                <span class="pres-inst-pill">${INSTITUTE}</span>
                <span class="pres-slide-badge">Topic Intro</span>
              </div>
            </div>

            <div class="slide-header" style="margin-bottom:6px;">
              <div>
                <div class="section-tag">${info.badge}</div>
                <h2 class="slide-title">${info.heading}</h2>
              </div>
            </div>

            <div class="topic-intro-grid">
              <div class="topic-photo-panel">
                <div class="topic-photo-wrap">
                  <img src="${topic.image}" alt="${topic.title}" loading="eager" />
                </div>
                <div class="topic-photo-caption">&#128247; Real Industrial Hardware &mdash; ${topic.title}</div>
              </div>

              <div class="topic-theory-panel">
                <div class="topic-what-box">
                  <h4>&#128218; What Is It?</h4>
                  <p>${info.whatIs}</p>
                </div>

                <div class="topic-steps-box">
                  <h4>&#9881; How It Works (Step-by-Step)</h4>
                  <ol>${info.howItWorks.map(st => `<li>${st}</li>`).join('')}</ol>
                </div>

                <div class="topic-use-pill">
                  &#127981; <strong>Real-World Application:</strong> ${info.realUse}
                </div>
              </div>
            </div>
          </div>

          <div class="pres-footer-bar">
            <button class="ctrl-btn btn-neutral" data-jump="${topic.simCat}" data-return-slide="${domIdx}" style="padding:8px 16px;font-size:12.5px;">&#9881; Open Live ${topic.simLabel} &nearr;</button>
            <button class="ctrl-btn btn-start" data-next-slide style="padding:9px 20px;font-size:13px;">Start Detailed Slides &darr;</button>
          </div>
        </div>
      </section>
    `;
  }

  function buildDeckHTML() {
    let html = '';

    const simMetaBySlide = (num, fallbackCat, fallbackLabel) => {
      if (num <= 4) return { cat: 'house', label: 'House Wiring Simulator' };
      if (num <= 8) return { cat: 'motor', label: 'Motor Control Simulator' };
      if (num <= 12) return { cat: 'relay', label: 'Relay & ATS Simulator' };
      if (num === 13) return { cat: 'timer', label: '14-Pin Timer Simulator' };
      if (num === 14) return { cat: 'counter', label: 'Counter & Traffic Simulator' };
      if (num <= 16) return { cat: 'vfd', label: 'VFD Drive Simulator' };
      return { cat: fallbackCat || 'plc', label: fallbackLabel || 'S7-1200 PLC & HMI Simulator' };
    };

    const renderTechSlide = (s, m, topic, domIdx, badgeText, isLastOfSection) => {
      const sim = simMetaBySlide(s.num, topic.simCat, topic.simLabel);
      const cardsHtml = s.cards.map(c => `
        <div class="pres-point-card">
          <h4>&#9889; ${c.h}</h4>
          <ul>${c.list.map(li => `<li>${li}</li>`).join('')}</ul>
        </div>
      `).join('');

      return `
        <section class="slide">
          <div class="slide-card pres-slide-card">
            <div>
              <div class="pres-banner">
                <div class="pres-left">
                  <div class="pres-avatar-sm">${avatarContent(m)}</div>
                  <div class="pres-info">
                    <h4>${m.name}</h4>
                    <div class="pres-meta"><strong>Roll: ${m.roll}</strong>${m.phone ? ` &middot; ${m.phone}` : ''} &middot; Topic: ${topic.title}</div>
                  </div>
                </div>
                <div class="pres-right">
                  <span class="pres-inst-pill">${INSTITUTE}</span>
                  <span class="pres-slide-badge">${badgeText}</span>
                </div>
              </div>

              <div class="slide-header" style="margin-bottom:8px;">
                <div>
                  <div class="section-tag">${s.tag}</div>
                  <h2 class="slide-title">${s.title}</h2>
                  <p class="slide-subtitle">${s.subtitle}</p>
                </div>
              </div>

              <div class="pres-body-grid">${cardsHtml}</div>

              ${s.example ? `
                <div class="pres-example-box">
                  <div class="pres-example-label">&#128161; How It Works &amp; Simple Real-World Example</div>
                  <div class="pres-example-text">${s.example}</div>
                </div>
              ` : ''}
            </div>

            <div class="pres-footer-bar">
              <button class="ctrl-btn btn-neutral" data-jump="${sim.cat}" data-return-slide="${domIdx}" style="padding:8px 16px;font-size:12.5px;">&#9881; Open Live ${sim.label} &nearr;</button>
              ${isLastOfSection && isSoloMode
                ? '<span style="font-family:var(--font-mono);font-size:12px;color:#34d399;font-weight:700;">&#10003; Thank You &mdash; End of Section</span>'
                : `<button class="scroll-cue" data-next-slide>${isLastOfSection ? 'Finish Section &amp; Handoff &darr;' : 'Next Slide &darr;'}</button>`
              }
            </div>
          </div>
        </section>
      `;
    };

    // --- SOLO PRESENTER MODE (?p=mizanur, ?p=kawser, ?p=shoriful, ?p=monir, ?p=parvez) ---
    if (isSoloMode) {
      const assignedSections = SECTIONS.filter(sec => sec.member.id === soloMember.id);
      const useSections = assignedSections.length ? assignedSections : [SECTIONS[0]];
      let soloDomIdx = 0;
      useSections.forEach((sec, sIdx) => {
        const slidesForTopic = SLIDES_DATA.filter(s => TOPIC_KEYS[s.member] === sec.topic.key);
        html += renderMemberIntroSlide(soloMember, sec.topic, sec.slotNum, sec.slideRange, soloDomIdx === 0);
        soloDomIdx++;
        html += renderTopicIntroSlide(soloMember, sec.topic, soloDomIdx);
        soloDomIdx++;
        slidesForTopic.forEach((s, i) => {
          const isVeryLast = (sIdx === useSections.length - 1) && (i === slidesForTopic.length - 1);
          html += renderTechSlide(s, soloMember, sec.topic, soloDomIdx, `Slide ${i + 1} / ${slidesForTopic.length}`, isVeryLast);
          soloDomIdx++;
        });
      });
      return html;
    }

    // --- FULL GROUP MODE: SLIDE 0 (COVER) ---
    const teamCards = SECTIONS.map(sec => `
      <button class="member-card" data-pres-slide="${sec.startIndex}">
        <div class="member-photo">${avatarContent(sec.member)}</div>
        <div class="member-name">${sec.member.name}</div>
        <div class="member-roll">Roll: ${sec.member.roll}</div>
        <div class="member-topic">${sec.topic.title}</div>
        <div class="member-slides-pill">${sec.slideRange}</div>
      </button>
    `).join('');

    html += `
      <section class="slide in-view">
        <div class="hero-card" style="padding:32px 36px;">
          <div class="hero-inner">
            <div class="spi-cover-top">
              <div class="spi-logo" aria-label="${INSTITUTE} Crest">
                <img src="assets/spi-logo.jpg" alt="${INSTITUTE} Logo" style="width:100%;height:100%;object-fit:contain;border-radius:12px;" />
              </div>
              <div>
                <div class="spi-inst-name">${INSTITUTE}</div>
                <div class="spi-inst-sub">${SESSION}</div>
              </div>
            </div>

            <h2 style="font-size:clamp(22px,2.8vw,34px);margin-bottom:8px;">
              Industrial <span>Automation</span>, Motor Control, VFD &amp; <span>PLC/HMI</span>
            </h2>
            <p style="margin-bottom:14px;font-size:14.5px;">
              ${DEPARTMENT} &mdash; Practical Training on House Wiring, 3-Phase Motor Control, Relay Logic, VFD &amp; Siemens S7-1200 PLC.
            </p>

            <div class="team-grid-5">${teamCards}</div>

            <div class="cover-actions" style="margin-bottom:0;">
              <span class="cover-section-lbl">${DEPARTMENT} &middot; Industrial Attachment</span>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="ctrl-btn btn-start" data-pres-slide="1" style="padding:8px 18px;font-size:12.5px;">Start Presentation &darr;</button>
                <button class="ctrl-btn btn-amber" data-pres-slide="${1 + SECTIONS.length * 6}" style="padding:8px 16px;font-size:12.5px;">Future Project &rarr;</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    // --- 5 SECTIONS x (1 PERSONAL INTRO + 1 TOPIC HARDWARE INTRO + 4 TECHNICAL SLIDES) ---
    let domIdx = 1;
    let techNum = 1;
    SECTIONS.forEach(sec => {
      html += renderMemberIntroSlide(sec.member, sec.topic, sec.slotNum, sec.slideRange, false);
      domIdx++;
      html += renderTopicIntroSlide(sec.member, sec.topic, domIdx);
      domIdx++;
      const topicSlides = SLIDES_DATA.filter(s => TOPIC_KEYS[s.member] === sec.topic.key);
      topicSlides.forEach((s, i) => {
        html += renderTechSlide(s, sec.member, sec.topic, domIdx, `Slide ${techNum} / 22`, i === topicSlides.length - 1);
        techNum++;
        domIdx++;
      });
    });

    // --- SLIDE 21: FUTURE UNIQUE PROJECT PLAN & SYSTEM FLOWCHART ---
    html += `
      <section class="slide">
        <div class="slide-card">
          <div class="pres-banner">
            <div class="pres-left">
              <div class="pres-avatar-sm">FP</div>
              <div class="pres-info">
                <h4>Future Unique Project — Team Innovation Proposal</h4>
                <div class="pres-meta"><strong>Smart Solar-Grid Hybrid ATS + IoT PLC &amp; VFD Factory System</strong></div>
              </div>
            </div>
            <div class="pres-right">
              <span class="pres-inst-pill">${INSTITUTE}</span>
              <span class="pres-slide-badge">Slide 21 / 22</span>
            </div>
          </div>

          <div class="slide-header" style="margin-bottom:10px;">
            <div>
              <div class="section-tag">Future Project &middot; Plan &amp; Architecture Flowchart</div>
              <h2 class="slide-title">Smart Solar-Grid Hybrid ATS + IoT PLC Energy Automation</h2>
              <p class="slide-subtitle">Unifying Renewable Solar Priority, Zero-Downtime ATS, VFD Energy Saving &amp; Cloud IoT Monitoring.</p>
            </div>
            <button class="scroll-cue" data-next-slide>Live Project Simulation &darr;</button>
          </div>

          <div class="canvas-panel" style="margin-bottom:14px;padding:14px 16px;">
            <div class="canvas-title" style="margin-bottom:6px;">System Architecture &amp; Decision Flowchart (Solar &rarr; Grid &rarr; Generator &rarr; PLC/VFD)</div>
            <div class="svg-wrap" style="margin:0;">
              <svg viewBox="0 0 860 175" xmlns="http://www.w3.org/2000/svg">
                <!-- 3 Power Sources -->
                <rect x="14" y="14" width="136" height="40" rx="8" fill="#111c32" stroke="#10b981" stroke-width="2"/>
                <text x="82" y="31" class="svg-label-bold" fill="#34d399">1. SOLAR PV + BAT</text>
                <text x="82" y="45" class="svg-label">Priority 1 (Green)</text>

                <rect x="14" y="68" width="136" height="40" rx="8" fill="#111c32" stroke="#38bdf8" stroke-width="2"/>
                <text x="82" y="85" class="svg-label-bold" fill="#38bdf8">2. UTILITY GRID</text>
                <text x="82" y="99" class="svg-label">Priority 2 (415V)</text>

                <rect x="14" y="122" width="136" height="40" rx="8" fill="#111c32" stroke="#f59e0b" stroke-width="2"/>
                <text x="82" y="139" class="svg-label-bold" fill="#fbbf24">3. STANDBY GEN</text>
                <text x="82" y="153" class="svg-label">Priority 3 (Backup)</text>

                <!-- Flow Arrows to Hybrid ATS -->
                <path d="M 150 34 L 210 34 L 210 88 L 235 88" class="wire-live"/>
                <path d="M 150 88 L 235 88" class="wire-neutral"/>
                <path d="M 150 142 L 210 142 L 210 88" class="wire-standby"/>

                <!-- Smart Hybrid ATS -->
                <rect x="235" y="48" width="150" height="80" rx="10" fill="#0d1c33" stroke="#10b981" stroke-width="2"/>
                <text x="310" y="74" class="svg-label-bold" fill="#34d399">SMART HYBRID ATS</text>
                <text x="310" y="92" class="svg-label" fill="#e2e8f0">Auto Source Select</text>
                <text x="310" y="108" class="svg-label" fill="#fbbf24">Zero-Short Interlock</text>

                <path d="M 385 88 L 440 88" class="wire-live"/>

                <!-- S7-1200 PLC + ESP32 IoT -->
                <rect x="440" y="34" width="165" height="108" rx="10" fill="#0d1c33" stroke="#38bdf8" stroke-width="2"/>
                <text x="522" y="58" class="svg-label-bold" fill="#38bdf8">S7-1200 PLC + IoT</text>
                <text x="522" y="76" class="svg-label" fill="#e2e8f0">Monitors SOC, kW, Faults</text>
                <text x="522" y="94" class="svg-label" fill="#34d399">Sends Freq Ref to VFD</text>
                <text x="522" y="114" class="svg-label" fill="#fbbf24">Live Mobile/Web Dashboard</text>

                <path d="M 605 88 L 660 88" class="wire-live"/>

                <!-- Smart VFD + Factory Load -->
                <rect x="660" y="48" width="184" height="80" rx="10" fill="#111c32" stroke="#10b981" stroke-width="2"/>
                <text x="752" y="74" class="svg-label-bold" fill="#34d399">VFD + FACTORY LOAD</text>
                <text x="752" y="92" class="svg-label" fill="#e2e8f0">Adaptive RPM (0–50Hz)</text>
                <text x="752" y="108" class="svg-label" fill="#34d399">Up to 45% Energy Saved</text>
              </svg>
            </div>
          </div>

          <div class="pres-body-grid">
            <div class="pres-point-card">
              <h4>&#127919; Project Goals &amp; Impact</h4>
              <ul>
                <li>Automatically prioritizes free <strong>Solar Energy</strong> first, falling back to <strong>Grid</strong> and <strong>Generator</strong> with zero downtime.</li>
                <li>PLC dynamically reduces VFD motor speed during low-load periods to cut electricity bills by 30–45%.</li>
                <li>IoT gateway sends live power, fault alerts, and kWh savings to mobile &amp; PC dashboards.</li>
              </ul>
            </div>
            <div class="pres-point-card">
              <h4>&#128295; Core Hardware &amp; Implementation Plan</h4>
              <ul>
                <li><strong>Control:</strong> Siemens S7-1200 PLC + ESP32 Modbus/MQTT IoT Module.</li>
                <li><strong>Power:</strong> 3-Contactor Interlocked Hybrid ATS + 3-Phase VFD Drive + Voltage/Current Sensors.</li>
                <li><strong>Next Slide:</strong> Test our live real-time interactive SCADA simulation of this system!</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    `;

    // --- SLIDE 22: FUTURE UNIQUE PROJECT LIVE REAL-TIME SIMULATION ---
    html += `
      <section class="slide">
        <div class="slide-card">
          <div class="pres-banner">
            <div class="pres-left">
              <div class="pres-avatar-sm">SIM</div>
              <div class="pres-info">
                <h4>Future Project — Live Real-Time Simulation</h4>
                <div class="pres-meta"><strong>Smart Solar-Grid Hybrid ATS + PLC/VFD Energy Optimizer</strong></div>
              </div>
            </div>
            <div class="pres-right">
              <span class="pres-inst-pill">${INSTITUTE}</span>
              <span class="pres-slide-badge">Slide 22 / 22</span>
            </div>
          </div>

          <div id="fpStatusBanner" class="status-banner running">
            <div class="status-left"><span>&#9728;</span><span id="fpStatusText">SOLAR PRIORITY ACTIVE — Running Factory VFD Load on 100% Free Solar Energy!</span></div>
            <div id="fpStatusRight" class="status-right">SOURCE: SOLAR PV</div>
          </div>

          <div class="sim-grid">
            <div class="canvas-panel">
              <div class="canvas-header">
                <div>
                  <div class="canvas-title">Live Hybrid Energy SCADA — Real-Time Source Switching &amp; VFD Power Flow</div>
                  <div id="fpCanvasState" class="canvas-state is-live">ACTIVE SOURCE: SOLAR PV · ECO SAVING MODE</div>
                </div>
              </div>
              <div class="vfd-readout-grid">
                <div class="vfd-meter"><div id="fpDispSrc" class="m-val" style="font-size:15px;">SOLAR</div><div class="m-lbl">Active Source</div></div>
                <div class="vfd-meter"><div id="fpDispKw" class="m-val">3.2 kW</div><div class="m-lbl">Load Power</div></div>
                <div class="vfd-meter"><div id="fpDispSoc" class="m-val">88%</div><div class="m-lbl">Battery SOC</div></div>
                <div class="vfd-meter"><div id="fpDispSave" class="m-val">100%</div><div class="m-lbl">Grid Saved</div></div>
              </div>
              <div class="svg-wrap" id="fpSvgContainer"></div>
              <div id="fpFlowBox" class="flow-terminal"></div>
            </div>

            <div class="control-panel">
              <div class="control-header">
                <div class="control-title">&#9889; Live Environment &amp; Load Controls</div>
                <button id="fpResetBtn" class="btn-reset">&#8635; Reset</button>
              </div>
              <div class="btn-grid-2">
                <button id="btnFpSolar" class="ctrl-btn btn-start">Solar PV: SUNNY (ON)</button>
                <button id="btnFpGrid" class="ctrl-btn btn-start">Main Grid: ONLINE</button>
              </div>
              <button id="btnFpEco" class="ctrl-btn btn-amber active">&#127807; PLC Auto-Eco VFD Optimizer: ON</button>
              <div class="slider-group">
                <div class="slider-label">
                  <span>Factory Demand / VFD Frequency</span>
                  <span id="fpFreqVal" class="slider-val">38 Hz</span>
                </div>
                <input id="fpFreqSlider" type="range" min="15" max="50" value="38" />
              </div>
              <div class="motor-widget">
                <div class="motor-left">
                  <div id="fpRotor" class="motor-rotor running spin-cw">M3~</div>
                  <div class="motor-info">
                    <h4>Smart VFD Factory Motor</h4>
                    <p id="fpMotorSpec">1140 RPM &middot; 3.2 kW &middot; Solar Powered</p>
                  </div>
                </div>
                <div id="fpBadge" class="motor-badge run">SOLAR</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    return html;
  }

  // Mount Presentation Deck
  const deckEl = document.getElementById('groupPresentationDeck');
  if (deckEl) {
    deckEl.innerHTML = buildDeckHTML();
    if (isSoloMode) {
      const assigned = SECTIONS.find(sec => sec.member.id === soloMember.id);
      const topicTitle = assigned ? assigned.topic.title : 'Presentation';
      deckEl.setAttribute('data-title', `${INSTITUTE} · ${soloMember.name} (${topicTitle})`);
      document.title = `${soloMember.name} — ${INSTITUTE}`;
    } else {
      deckEl.setAttribute('data-title', `00 · ${INSTITUTE} — Group Presentation`);
    }
  }

  // ==========================================================================
  // LIVE FUTURE PROJECT SIMULATION ENGINE (SLIDE 22)
  // ==========================================================================
  const fp = { solarOk: true, gridOk: true, ecoMode: true, freq: 38, soc: 88 };
  const fpEls = {
    svg: document.getElementById('fpSvgContainer'),
    banner: document.getElementById('fpStatusBanner'),
    text: document.getElementById('fpStatusText'),
    right: document.getElementById('fpStatusRight'),
    state: document.getElementById('fpCanvasState'),
    flow: document.getElementById('fpFlowBox'),
    dispSrc: document.getElementById('fpDispSrc'),
    dispKw: document.getElementById('fpDispKw'),
    dispSoc: document.getElementById('fpDispSoc'),
    dispSave: document.getElementById('fpDispSave'),
    btnSolar: document.getElementById('btnFpSolar'),
    btnGrid: document.getElementById('btnFpGrid'),
    btnEco: document.getElementById('btnFpEco'),
    btnReset: document.getElementById('fpResetBtn'),
    slider: document.getElementById('fpFreqSlider'),
    freqVal: document.getElementById('fpFreqVal'),
    rotor: document.getElementById('fpRotor'),
    spec: document.getElementById('fpMotorSpec'),
    badge: document.getElementById('fpBadge')
  };

  if (fpEls.svg) {
    function wireSync(d, mode) {
      if (mode === 'live') {
        const dly = -((Date.now() / 1000) % 2.6).toFixed(2);
        return `<path d="${d}" class="wire-live"/><path d="${d}" class="wire-live-flow" style="animation-delay:${dly}s"/>`;
      }
      if (mode === 'standby') return `<path d="${d}" class="wire-standby"/>`;
      if (mode === 'fault') return `<path d="${d}" class="wire-fault"/>`;
      return `<path d="${d}" class="wire-off"/>`;
    }

    function renderFp() {
      const effFreq = fp.ecoMode ? Math.max(15, Math.round(fp.freq * 0.85)) : fp.freq;
      const rpm = Math.round((120 * effFreq) / 4);
      // Cubic affinity law for centrifugal pump/fan power!
      const kw = (7.5 * Math.pow(effFreq / 50, 2.2)).toFixed(1);
      const source = (fp.solarOk && fp.soc > 15) ? 'SOLAR' : (fp.gridOk ? 'GRID' : 'GEN');
      const gridSaved = source === 'SOLAR' ? '100%' : (fp.ecoMode ? '32%' : '0%');

      fpEls.dispSrc.textContent = source;
      fpEls.dispSrc.style.color = source === 'SOLAR' ? '#34d399' : (source === 'GRID' ? '#38bdf8' : '#fbbf24');
      fpEls.dispKw.textContent = `${kw} kW`;
      fpEls.dispSoc.textContent = `${Math.round(fp.soc)}%`;
      fpEls.dispSave.textContent = gridSaved;
      fpEls.freqVal.textContent = `${fp.freq} Hz${fp.ecoMode ? ` (Eco: ${effFreq}Hz)` : ''}`;

      fpEls.btnSolar.textContent = `Solar PV: ${fp.solarOk ? 'SUNNY (ON)' : 'CLOUDY (OFF)'}`;
      fpEls.btnSolar.className = `ctrl-btn ${fp.solarOk ? 'btn-start' : 'btn-stop'}`;
      fpEls.btnGrid.textContent = `Main Grid: ${fp.gridOk ? 'ONLINE' : 'BLACKOUT'}`;
      fpEls.btnGrid.className = `ctrl-btn ${fp.gridOk ? 'btn-start' : 'btn-danger-outline active'}`;
      fpEls.btnEco.textContent = `🌿 PLC Auto-Eco VFD Optimizer: ${fp.ecoMode ? 'ON' : 'OFF'}`;
      fpEls.btnEco.className = `ctrl-btn btn-amber ${fp.ecoMode ? 'active' : ''}`;

      fpEls.svg.innerHTML = `
        <svg viewBox="0 0 680 195" xmlns="http://www.w3.org/2000/svg">
          <!-- Solar PV -->
          <rect x="16" y="14" width="128" height="44" rx="8" fill="#111c32" stroke="${source === 'SOLAR' ? '#10b981' : '#334155'}" stroke-width="2"/>
          <text x="80" y="33" class="svg-label-bold" fill="${fp.solarOk ? '#34d399' : '#64748b'}">SOLAR PV</text>
          <text x="80" y="48" class="svg-label">${fp.solarOk ? `SOC ${Math.round(fp.soc)}%` : 'NO SUN'}</text>
          ${wireSync('M 144 36 L 210 36 L 210 95 L 250 95', source === 'SOLAR' ? 'live' : 'off')}

          <!-- Main Grid -->
          <rect x="16" y="74" width="128" height="44" rx="8" fill="#111c32" stroke="${source === 'GRID' ? '#38bdf8' : (fp.gridOk ? '#475569' : '#ef4444')}" stroke-width="2"/>
          <text x="80" y="93" class="svg-label-bold" fill="${fp.gridOk ? '#38bdf8' : '#f87171'}">MAIN GRID</text>
          <text x="80" y="108" class="svg-label">${fp.gridOk ? '415V READY' : 'BLACKOUT'}</text>
          ${wireSync('M 144 96 L 250 96', source === 'GRID' ? 'live' : (fp.gridOk ? 'standby' : 'fault'))}

          <!-- Backup Gen -->
          <rect x="16" y="134" width="128" height="44" rx="8" fill="#111c32" stroke="${source === 'GEN' ? '#f59e0b' : '#334155'}" stroke-width="2"/>
          <text x="80" y="153" class="svg-label-bold" fill="${source === 'GEN' ? '#fbbf24' : '#64748b'}">GENERATOR</text>
          <text x="80" y="168" class="svg-label">${source === 'GEN' ? 'RUNNING' : 'STANDBY'}</text>
          ${wireSync('M 144 156 L 210 156 L 210 96', source === 'GEN' ? 'live' : 'off')}

          <!-- Hybrid ATS + PLC Core -->
          <rect x="250" y="54" width="150" height="84" rx="10" fill="#060b14" stroke="#10b981" stroke-width="2"/>
          <text x="325" y="78" class="svg-label-bold" fill="#34d399">HYBRID ATS + PLC</text>
          <text x="325" y="97" class="svg-label" fill="#38bdf8">Selected: ${source}</text>
          <text x="325" y="114" class="svg-label" fill="#fbbf24">IoT Telemetry: LIVE</text>

          ${wireSync('M 400 96 L 485 96', 'live')}

          <!-- Smart VFD + Motor -->
          <rect x="485" y="54" width="175" height="84" rx="10" fill="#111c32" stroke="#10b981" stroke-width="2"/>
          <text x="572" y="78" class="svg-label-bold" fill="#f8fafc">SMART VFD MOTOR</text>
          <text x="572" y="98" class="svg-label" fill="#34d399">${effFreq} Hz &middot; ${rpm} RPM</text>
          <text x="572" y="116" class="svg-label" fill="#38bdf8">Load: ${kw} kW</text>
        </svg>
      `;

      fpEls.banner.className = `status-banner ${source === 'GEN' ? 'standby' : 'running'}`;
      fpEls.text.textContent = source === 'SOLAR'
        ? `SOLAR PRIORITY ACTIVE — Factory running at ${rpm} RPM (${kw} kW) on 100% Free Solar Energy!`
        : (source === 'GRID'
          ? `SOLAR LOW — Hybrid ATS seamlessly transferred load to Utility Grid (${kw} kW).`
          : `GRID BLACKOUT + NO SOLAR — Standby Generator automatically took over Factory Load (${kw} kW)!`);
      fpEls.right.textContent = `SOURCE: ${source}`;
      fpEls.state.textContent = `ACTIVE SOURCE: ${source} · ${effFreq} Hz · ${kw} kW`;
      fpEls.flow.textContent = `IOT PLC LOG: Source=${source} | VFD=${effFreq}Hz (${rpm} RPM) | Power=${kw}kW | Grid Energy Saved=${gridSaved}`;
      fpEls.rotor.style.animationDuration = `${(50 / effFreq * 0.7).toFixed(2)}s`;
      fpEls.spec.textContent = `${rpm} RPM · ${kw} kW · ${source} Powered`;
      fpEls.badge.textContent = source;
    }

    setInterval(() => {
      if (fp.solarOk) fp.soc = Math.min(100, fp.soc + 0.25);
      else fp.soc = Math.max(12, fp.soc - 0.5);
      renderFp();
    }, 500);

    fpEls.btnSolar.addEventListener('click', () => { fp.solarOk = !fp.solarOk; renderFp(); });
    fpEls.btnGrid.addEventListener('click', () => { fp.gridOk = !fp.gridOk; renderFp(); });
    fpEls.btnEco.addEventListener('click', () => { fp.ecoMode = !fp.ecoMode; renderFp(); });
    fpEls.slider.addEventListener('input', (e) => { fp.freq = Number(e.target.value); renderFp(); });
    fpEls.btnReset.addEventListener('click', () => { fp.solarOk = true; fp.gridOk = true; fp.ecoMode = true; fp.freq = 38; fp.soc = 88; fpEls.slider.value = 38; renderFp(); });
    renderFp();
  }

  // Expose Handoff Data for main.js (1st Scroll = Alert, 2nd Scroll = Proceed!)
  window.SPI_HANDOFF_POINTS = HANDOFF_POINTS;
  window.SPI_INSTITUTE = INSTITUTE;
})();

