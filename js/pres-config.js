// ============================================================================
// SHARED PRESENTATION CONFIGURATION (Synced between /, /admin, /guid & Solo URLs)
// ============================================================================
(function () {
  const STORAGE_KEY = 'spi_pres_config_v1';

  const DEFAULT_CONFIG = {
    institute: 'Sherpur Polytechnic Institute',
    department: 'Department of Electrical Technology',
    session: '3-Month Industrial Attachment · Electrical & Automation',
    showDevPopup: true,
    members: [
      {
        id: 'mizanur',
        slug: 'mizanur',
        name: 'Md Mizanur Rahman',
        roll: '770480',
        phone: '',
        initials: 'MR',
        photo: 'assets/mizanur.jpg'
      },
      {
        id: 'kawser',
        slug: 'kawser',
        name: 'Kawser Ahmed',
        roll: '794091',
        phone: '',
        initials: 'KA',
        photo: 'assets/kawser.jpg'
      },
      {
        id: 'shoriful',
        slug: 'shoriful',
        name: 'Mohammad Shoriful Islam',
        roll: '770475',
        phone: '',
        initials: 'MS',
        photo: 'assets/shoriful.jpg'
      },
      {
        id: 'monir',
        slug: 'monir',
        name: 'Mohammad Moniruzzaman',
        roll: '770482',
        phone: '',
        initials: 'MM',
        photo: 'assets/monir.jpg'
      },
      {
        id: 'parvez',
        slug: 'parvez',
        name: 'Md Parvez Hasan',
        roll: '770478',
        phone: '',
        initials: 'PH',
        photo: 'assets/parvez.jpg'
      }
    ],
    topics: [
      {
        key: 'house',
        memberId: 'mizanur',
        title: 'Domestic House Wiring & Electrical Safety',
        simCat: 'house',
        simLabel: 'House Wiring Simulator',
        image: 'assets/topic-house.jpg',
        intro: {
          badge: 'Topic 01 · Hardware Introduction',
          heading: 'What is Domestic House Wiring & Distribution Board?',
          whatIs: 'House wiring is the structured electrical network that safely distributes 230V AC power from the main utility meter through a Distribution Board (MCB & RCCB) to lights, fans, and power sockets.',
          howItWorks: [
            'Incoming Phase (Live) & Neutral pass through Main Isolator, 30mA RCCB (shock protection), and branch MCBs (overload/short-circuit protection).',
            'Every room load is wired in parallel across Phase and Neutral so each appliance gets full 230V independently.',
            'Green/Yellow Earth (PE) connects metallic appliance bodies directly to ground for human safety.'
          ],
          realUse: 'Used in every residential home, apartment, office, and commercial building.'
        }
      },
      {
        key: 'motor',
        memberId: 'kawser',
        title: '3-Phase Industrial Motor Controlling',
        simCat: 'motor',
        simLabel: 'Motor Control Simulator',
        image: 'assets/topic-motor.jpg',
        intro: {
          badge: 'Topic 02 · Hardware Introduction',
          heading: 'What is 3-Phase Motor Control & Magnetic Contactor?',
          whatIs: 'Industrial motor control uses Magnetic Contactors, Thermal Overload Relays (OLR), and Timers to safely start, stop, reverse, and protect heavy 415V 3-phase induction motors.',
          howItWorks: [
            'Pressing a safe low-voltage Start Pushbutton energizes the Magnetic Contactor coil (A1–A2), pulling 3 heavy copper power blades closed.',
            'An auxiliary NO contact latches (holds) the motor ON after releasing the button, while OLR trips the circuit on overcurrent.',
            'For motors above 5 HP, Automatic Star-Delta starters reduce starting current to 33% before shifting to full Delta power.'
          ],
          realUse: 'Used in rice mills, water pumps, cranes, conveyors, and factory machinery.'
        }
      },
      {
        key: 'relay',
        memberId: 'shoriful',
        title: 'Relay Logic, Interlocking, ATS & Safety',
        simCat: 'relay',
        simLabel: 'Relay & ATS Simulator',
        image: 'assets/topic-relay.jpg',
        intro: {
          badge: 'Topic 03 · Hardware Introduction',
          heading: 'What is Relay Logic & Automatic Transfer Switch (ATS)?',
          whatIs: 'Electromagnetic relays are electrically operated switches that allow safe 24V DC control circuits to automate complex locking, priority interlocking, emergency stops, and Grid-to-Generator ATS power switching.',
          howItWorks: [
            'Energizing a relay coil creates a magnetic field that flips Common (COM) contacts from Normally Closed (NC) to Normally Open (NO).',
            'Cross-wired NC contacts create electrical interlocks so conflicting circuits (like Grid & Generator) can never turn ON simultaneously.',
            'Self-holding latches and single-pushbutton flip-flop circuits remember ON/OFF states with 100% hardwired reliability.'
          ],
          realUse: 'Used in hospital/factory ATS panels, safety E-Stop systems, and industrial control cabinets.'
        }
      },
      {
        key: 'vfd',
        memberId: 'monir',
        title: 'Timers, Counters & VFD Speed Drives',
        simCat: 'vfd',
        simLabel: 'VFD Drive Simulator',
        image: 'assets/topic-vfd.jpg',
        intro: {
          badge: 'Topic 04 · Hardware Introduction',
          heading: 'What are Timers, Counters & VFD (Variable Frequency Drive)?',
          whatIs: 'Timers & Counters automate time-based and count-based processes, while a VFD (Inverter) is a power-electronics drive that smoothly controls 3-phase AC motor speed by varying output frequency (Hz) and voltage.',
          howItWorks: [
            '14-Pin On-Delay Timers switch contacts after a preset time; 8-Pin Digital Counters count NPN sensor pulses to stop batches accurately.',
            'A VFD converts fixed 50Hz AC → DC (Rectifier + DC Bus) → Variable 0–50Hz AC (IGBT PWM Inverter) keeping V/f ratio constant.',
            'Lowering motor frequency reduces speed smoothly (Ns = 120f/P), eliminating inrush shock and saving 30–50% electricity.'
          ],
          realUse: 'Used in textile spinning mills, packaging conveyors, HVAC blowers, and industrial pumps.'
        }
      },
      {
        key: 'plc',
        memberId: 'parvez',
        title: 'Siemens S7-1200 PLC & HMI SCADA',
        simCat: 'plc',
        simLabel: 'S7-1200 PLC & HMI Simulator',
        image: 'assets/topic-plc.jpg',
        intro: {
          badge: 'Topic 05 · Hardware Introduction',
          heading: 'What is a PLC (Programmable Logic Controller) & HMI?',
          whatIs: 'A PLC (like Siemens S7-1200) is an industrial rugged computer that replaces cabinets full of hardwired relays, timers, and counters with flexible Ladder Logic software — paired with an HMI touchscreen for live operator control.',
          howItWorks: [
            'Step 1 — Input Scan: Reads all physical sensors, switches & pushbuttons into memory (%I0.0–%I0.7).',
            'Step 2 — Program Execution: Solves IEC 61131-3 Ladder Logic networks top-to-bottom in ~2 milliseconds.',
            'Step 3 — Output Update: Energizes real factory motors, valves, lamps & alarms (%Q0.0–%Q0.7) while updating the HMI screen.'
          ],
          realUse: 'Used in automated bottling lines, smart water tanks, traffic control, and modern Industry 4.0 factories.'
        }
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getSpiConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_CONFIG);
      const saved = JSON.parse(raw);
      const base = clone(DEFAULT_CONFIG);
      if (saved.institute) base.institute = saved.institute;
      if (saved.department) base.department = saved.department;
      if (saved.session) base.session = saved.session;
      if (typeof saved.showDevPopup === 'boolean') base.showDevPopup = saved.showDevPopup;

      if (Array.isArray(saved.members) && saved.members.length === 5) {
        base.members = saved.members.map((m, i) => Object.assign({}, base.members[i], m));
      }
      if (Array.isArray(saved.topics) && saved.topics.length === 5) {
        // Preserve topic hardware intro defaults while allowing reorder + memberId reassignment!
        const defaultByKey = {};
        DEFAULT_CONFIG.topics.forEach(t => { defaultByKey[t.key] = t; });
        base.topics = saved.topics
          .filter(t => defaultByKey[t.key])
          .map(t => Object.assign({}, clone(defaultByKey[t.key]), {
            memberId: t.memberId || defaultByKey[t.key].memberId,
            title: t.title || defaultByKey[t.key].title
          }));
        if (base.topics.length !== 5) base.topics = clone(DEFAULT_CONFIG.topics);
      }
      return base;
    } catch (e) {
      return clone(DEFAULT_CONFIG);
    }
  }

  function saveSpiConfig(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  }

  function resetSpiConfig() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.SPI_DEFAULT_CONFIG = DEFAULT_CONFIG;
  window.getSpiConfig = getSpiConfig;
  window.saveSpiConfig = saveSpiConfig;
  window.resetSpiConfig = resetSpiConfig;
})();
