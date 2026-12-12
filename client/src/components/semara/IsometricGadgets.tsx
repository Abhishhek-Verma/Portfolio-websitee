import { useEffect, useState } from "react";
import { Printer as PrinterIcon, Terminal as TerminalIcon, Power, FolderClosed } from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { PORTFOLIO_PROJECTS, type GadgetType } from "@/data/semaraData";

/* 1. Interactive Terminal + Keyboard Buttons (Education) */
function TerminalGadget() {
  const { playKeystroke } = useSound();
  const commands = [
    { cmd: "$ edu --degree", out: "B.Tech CSE · KIET (2023-27)" },
    { cmd: "$ edu --gpa", out: "Cumulative GPA: 8.25 / 10.00" },
    { cmd: "$ edu --core", out: "Java DSA · OS · DBMS · MERN" },
    { cmd: "$ edu --status", out: "Hackathons & Systems Builder" },
  ];
  const [lineIdx, setLineIdx] = useState(0);

  const runNext = (idx?: number) => {
    playKeystroke();
    setLineIdx((prev) => (typeof idx === "number" ? idx : (prev + 1) % commands.length));
  };

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 260 170" className="h-40 w-full select-none">
        <polygon points="55,18 195,18 205,30 65,30" fill="#2a2d34" />
        <rect x="65" y="30" width="140" height="84" rx="5" fill="#121316" stroke="#b98b45" strokeWidth="1.4" />
        <rect x="75" y="40" width="120" height="64" rx="3" fill="#1a1c22" />
        <text x="83" y="57" fill="#d9302a" fontSize="8" fontFamily="monospace">
          KIET_ACADEMIC_TTY
        </text>
        <text x="83" y="75" fill="#ecebe7" fontSize="8.5" fontFamily="monospace">
          {commands[lineIdx].cmd}
        </text>
        <text x="83" y="91" fill="#b98b45" fontSize="7.8" fontFamily="monospace">
          {commands[lineIdx].out}
        </text>

        <polygon
          points="45,124 215,124 232,154 28,154"
          fill="#22242a"
          stroke="#121316"
          strokeWidth="1.5"
          onClick={() => runNext()}
          className="cursor-pointer"
        />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <rect
            key={k}
            x={55 + k * 21}
            y={132}
            width="16"
            height="10"
            rx="1.5"
            fill={k === 6 ? "#d9302a" : "#ecebe7"}
            onClick={() => runNext()}
            className="cursor-pointer transition hover:opacity-80"
          />
        ))}
      </svg>

      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {["DEGREE", "GPA", "CORE", "NEXT"].map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            onClick={() => runNext(idx === 3 ? undefined : idx)}
            className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
              lineIdx === idx
                ? "bg-[#d9302a] text-[#f6f5f2]"
                : "bg-[#1d1e22] text-[#f6f5f2] hover:bg-[#d9302a]"
            }`}
          >
            {idx === 3 && <TerminalIcon className="h-3 w-3" />}
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 2. Interactive Analog Telemetry Gauge (Clean Dial Presets — NO clunky range slider) */
function GaugeGadget() {
  const { playGaugeTick } = useSound();
  const [load, setLoad] = useState(64);
  const angle = -120 + (load / 100) * 240;

  const presets = [
    { label: "IDLE", val: 24 },
    { label: "ACTIVE", val: 64 },
    { label: "PEAK", val: 94 },
  ];

  const triggerSweep = (val: number) => {
    setLoad(val);
    playGaugeTick(val);
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 240 165"
        onClick={() => triggerSweep(load > 80 ? 24 : load < 45 ? 64 : 94)}
        className="h-40 w-full cursor-pointer select-none"
      >
        <polygon points="50,130 190,130 210,152 30,152" fill="#1d1e22" />
        <circle cx="120" cy="80" r="58" fill="#121316" stroke="#b98b45" strokeWidth="4" />
        <circle cx="120" cy="80" r="50" fill="#f6f5f2" />
        <path
          d="M 80 105 A 46 46 0 1 1 160 105"
          fill="none"
          stroke="#1d1e22"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d="M 152 48 A 46 46 0 0 1 160 105"
          fill="none"
          stroke="#d9302a"
          strokeWidth="4"
        />
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "120px 80px", transition: "transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
          <line x1="120" y1="86" x2="120" y2="38" stroke="#d9302a" strokeWidth="2.8" strokeLinecap="round" />
        </g>
        <circle cx="120" cy="80" r="6" fill="#1d1e22" />
        <text x="120" y="114" textAnchor="middle" fill="#1d1e22" fontSize="10" fontFamily="monospace" fontWeight="bold">
          {load * 15} REACH
        </text>
      </svg>

      <div className="mt-2 flex items-center gap-1.5">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => triggerSweep(p.val)}
            className={`rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
              load === p.val
                ? "bg-[#d9302a] text-[#f6f5f2]"
                : "bg-[#1d1e22] text-[#f6f5f2] hover:bg-[#d9302a]"
            }`}
          >
            {p.label} ({p.val}%)
          </button>
        ))}
      </div>
    </div>
  );
}

/* 3. Interactive Server Rack + 3D Hinged Glass Door & Node Switches */
function RackGadget() {
  const { playRackDoor, playRackSwitch } = useSound();
  const [doorOpen, setDoorOpen] = useState(true);
  const [nodes, setNodes] = useState([true, true, true, true]);
  const names = ["NODE", "REDIS", "DOCKER", "AWS"];

  const toggleDoor = () => {
    const next = !doorOpen;
    setDoorOpen(next);
    playRackDoor(next);
  };

  const toggleNode = (idx: number) => {
    if (!doorOpen) return;
    setNodes((prev) => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      playRackSwitch(copy[idx]);
      return copy;
    });
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative h-[160px] w-[220px] select-none"
        style={{ perspective: "750px" }}
      >
        <svg viewBox="0 0 220 160" className="h-full w-full">
          {/* Isometric top bevel + depth side */}
          <polygon points="55,16 165,16 185,30 75,30" fill="#2a2d34" />
          <polygon points="165,16 185,30 185,156 165,148" fill="#181a20" />
          {/* Main Rack Cabinet */}
          <rect
            x="55"
            y="16"
            width="110"
            height="132"
            rx="4"
            fill="#121316"
            stroke="#b98b45"
            strokeWidth="1.4"
          />

          {/* Server Blades inside rack */}
          <g style={{ pointerEvents: doorOpen ? "auto" : "none" }}>
            {[0, 1, 2, 3].map((i) => {
              const active = nodes[i];
              const y = 28 + i * 28;
              return (
                <g key={i} onClick={() => toggleNode(i)} className="cursor-pointer">
                  <rect
                    x="65"
                    y={y}
                    width="90"
                    height="22"
                    rx="2"
                    fill="#1e2027"
                    stroke="rgba(255,255,255,0.12)"
                  />
                  <circle cx="75" cy={y + 11} r="3" fill={active ? "#22c55e" : "#d9302a"} />
                  <text x="85" y={y + 14} fill="#ecebe7" fontSize="8" fontFamily="monospace">
                    {names[i]} {active ? "UP" : "IDLE"}
                  </text>
                  <rect
                    x="135"
                    y={y + 8}
                    width={active ? 14 : 4}
                    height="6"
                    rx="1"
                    fill={active ? "#b98b45" : "#4b5563"}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* 3D Hinged Smoked-Glass Door (aligned 1:1 with SVG rect x=55 y=16 w=110 h=132) */}
        <div
          onClick={!doorOpen ? toggleDoor : undefined}
          title={doorOpen ? "Glass door open" : "Click to open glass door"}
          className={`absolute rounded-[4px] border border-[#b98b45]/85 shadow-lg ${
            doorOpen ? "pointer-events-none" : "cursor-pointer"
          }`}
          style={{
            left: "55px",
            top: "16px",
            width: "110px",
            height: "132px",
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
            transform: doorOpen ? "rotateY(-112deg)" : "rotateY(0deg)",
            transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            background:
              "linear-gradient(135deg, rgba(226,238,248,0.28) 0%, rgba(175,198,218,0.12) 45%, rgba(255,255,255,0.26) 58%, rgba(140,165,185,0.14) 100%)",
            backdropFilter: doorOpen ? "none" : "blur(1.2px)",
            boxShadow: doorOpen
              ? "-6px 4px 12px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.25)"
              : "0 4px 14px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(255,255,255,0.28)",
          }}
        >
          {/* Diagonal glass reflection streaks */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[3px]"
            style={{
              background:
                "linear-gradient(118deg, transparent 18%, rgba(255,255,255,0.34) 24%, rgba(255,255,255,0.06) 30%, transparent 36%, transparent 62%, rgba(255,255,255,0.22) 66%, transparent 72%)",
            }}
          />
          {/* Left brass hinges */}
          <span className="absolute -left-[3px] top-[20px] h-3.5 w-[5px] rounded-[1px] bg-[#b98b45] shadow-sm" />
          <span className="absolute -left-[3px] bottom-[20px] h-3.5 w-[5px] rounded-[1px] bg-[#b98b45] shadow-sm" />
          {/* Right metallic handle + lock status dot */}
          <span className="absolute right-2 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-full bg-[#e2e0da] shadow" />
          <span
            className={`absolute right-2 top-2.5 h-1.5 w-1.5 rounded-full ${
              doorOpen ? "bg-[#22c55e]" : "bg-[#d9302a]"
            }`}
          />
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleDoor}
          className="inline-flex items-center gap-1 rounded-sm bg-[#1d1e22] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f6f5f2] transition hover:bg-[#d9302a]"
        >
          <Power className="h-3 w-3" />
          {doorOpen ? "CLOSE RACK" : "OPEN RACK"}
        </button>
        <span className="font-mono text-[10px] text-[#7a7d85]">
          {nodes.filter(Boolean).length}/4 UP
        </span>
      </div>
    </div>
  );
}

/* 4. Reference-Grade 3D Isometric Credenza (Front-left facing, brass ruler, hinges, feet, cream side walls) */
const DRAWER_CERTIFICATES = [
  {
    code: "01 · AWS",
    shortLine1: "AWS Certified",
    shortLine2: "Developer",
    title: "AWS Certified Developer – Associate",
    issuer: "Amazon Web Services (AWS)",
    period: "February 2026",
  },
  {
    code: "02 · SQL",
    shortLine1: "Oracle SQL",
    shortLine2: "Database",
    title: "Database Programming with SQL",
    issuer: "Oracle Database Academy",
    period: "December 2025",
  },
  {
    code: "03 · MDB",
    shortLine1: "MongoDB",
    shortLine2: "Developer",
    title: "NoSQL Course Training – MongoDB Developer",
    issuer: "Infosys Springboard",
    period: "September 2025",
  },
  {
    code: "04 · OPS",
    shortLine1: "DevOps &",
    shortLine2: "Applied AI",
    title: "Getting Started with DevOps & Applied AI",
    issuer: "LinkedIn Learning · Infosys",
    period: "June 2025",
  },
];

function CabinetGadget() {
  const { playDrawer } = useSound();
  const [openIdx, setOpenIdx] = useState<number | null>(3);
  const labels = ["AWS DEV", "ORACLE SQL", "MONGODB", "DEVOPS/AI"];

  const toggle = (idx: number) => {
    const opening = openIdx !== idx;
    setOpenIdx(opening ? idx : null);
    playDrawer(opening);
  };

  const closeAll = () => {
    if (openIdx !== null) {
      setOpenIdx(null);
      playDrawer(false);
    }
  };

  const drawOrder = [0, 1, 2, 3].filter((i) => i !== openIdx);
  if (openIdx !== null) drawOrder.push(openIdx);
  const activeCert = openIdx !== null ? DRAWER_CERTIFICATES[openIdx] : null;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 -14 280 194" className="h-44 w-full select-none">
        <polygon points="30,126 78,42 252,106 184,174" fill="rgba(29,30,34,0.09)" />

        <circle cx="52" cy="118" r="4" fill="#b98b45" />
        <circle cx="192" cy="166" r="4" fill="#b98b45" />
        <circle cx="228" cy="136" r="4" fill="#b98b45" />

        <polygon points="36,56 80,26 236,84 192,114" fill="#22252d" stroke="#121316" strokeWidth="1.2" />
        <polygon points="56,51 70,42 152,72 138,81" fill="#c99649" stroke="#121316" strokeWidth="0.6" />
        <polygon points="168,78 188,65 214,75 194,88" fill="#f6f5f2" stroke="#1d1e22" strokeWidth="0.8" />

        <polygon points="192,114 236,84 236,136 192,166" fill="#121316" stroke="#1d1e22" strokeWidth="1" />
        <polygon points="192,120 198,116 198,125 192,129" fill="#b98b45" />
        <polygon points="192,150 198,146 198,155 192,159" fill="#b98b45" />

        <polygon points="36,56 192,114 192,166 36,108" fill="#14161b" />

        {drawOrder.map((i) => {
          const isOpen = openIdx === i;
          const bx = 42 + i * 37;
          const by = 63 + i * 13.7;
          const wX = 33;
          const wY = 12.2;
          const h = 44;

          const pullX = isOpen ? -19 : 0;
          const pullY = isOpen ? 12 : 0;

          const fx0 = bx + pullX;
          const fy0 = by + pullY;
          const fx1 = fx0 + wX;
          const fy1 = fy0 + wY;
          const cert = DRAWER_CERTIFICATES[i];

          // Upright page coordinates emerging from inside the open drawer
          const pageLeft = fx0 + 6;
          const pageTop = fy0 - 44;
          const pageW = 34;
          const pageH = 52;

          return (
            <g key={i} onClick={() => toggle(i)} className="cursor-pointer">
              {isOpen && (
                <g>
                  {/* Dark cabinet slot behind pulled-out drawer */}
                  <polygon
                    points={`${bx},${by} ${bx + wX},${by + wY} ${bx + wX},${by + wY + h} ${bx},${by + h}`}
                    fill="#090a0d"
                    stroke="#b98b45"
                    strokeWidth="0.8"
                  />
                  {/* Hollow open drawer interior (dark cavity, open on top) */}
                  <polygon
                    points={`${bx},${by} ${bx + wX},${by + wY} ${fx1},${fy1} ${fx0},${fy0}`}
                    fill="#14161b"
                    stroke="#1d1e22"
                    strokeWidth="0.9"
                  />
                  {/* Right side wall of pulled-out drawer */}
                  <polygon
                    points={`${bx + wX},${by + wY} ${fx1},${fy1} ${fx1},${fy1 + h} ${bx + wX},${by + wY + h}`}
                    fill="#e2dfd7"
                    stroke="#1d1e22"
                    strokeWidth="0.9"
                  />

                  {/* Upright Certificate Page rising out of the open drawer */}
                  <g>
                    <rect
                      x={pageLeft}
                      y={pageTop}
                      width={pageW}
                      height={pageH}
                      rx="1"
                      fill="#ffffff"
                      stroke="#1d1e22"
                      strokeWidth="1"
                    />
                    <rect x={pageLeft} y={pageTop} width={pageW} height="3" fill="#d9302a" />
                    <text
                      x={pageLeft + 3}
                      y={pageTop + 9.5}
                      fill="#d9302a"
                      fontSize="4.8"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {cert.code}
                    </text>
                    <text
                      x={pageLeft + 3}
                      y={pageTop + 17.5}
                      fill="#1d1e22"
                      fontSize="5"
                      fontFamily="sans-serif"
                      fontWeight="700"
                    >
                      {cert.shortLine1}
                    </text>
                    <text
                      x={pageLeft + 3}
                      y={pageTop + 23.5}
                      fill="#1d1e22"
                      fontSize="5"
                      fontFamily="sans-serif"
                      fontWeight="700"
                    >
                      {cert.shortLine2}
                    </text>
                    <line
                      x1={pageLeft + 3}
                      y1={pageTop + 27.5}
                      x2={pageLeft + pageW - 4}
                      y2={pageTop + 27.5}
                      stroke="#1d1e22"
                      strokeOpacity="0.25"
                      strokeWidth="0.7"
                    />
                    <text
                      x={pageLeft + 3}
                      y={pageTop + 33}
                      fill="#7a7d85"
                      fontSize="3.8"
                      fontFamily="monospace"
                    >
                      VERIFIED
                    </text>
                  </g>
                </g>
              )}

              {/* Drawer Front Panel (drawn over bottom of rising page so page sits inside drawer) */}
              <polygon
                points={`${fx0},${fy0} ${fx1},${fy1} ${fx1},${fy1 + h} ${fx0},${fy0 + h}`}
                fill={isOpen ? "#ffffff" : "#f6f5f2"}
                stroke={isOpen ? "#d9302a" : "#1d1e22"}
                strokeWidth={isOpen ? "1.4" : "1"}
              />
              <polygon
                points={`${fx0 + 7},${fy0 + 8} ${fx0 + 26},${fy0 + 15} ${fx0 + 26},${fy0 + 21} ${fx0 + 7},${fy0 + 14}`}
                fill="#f6f5f2"
                stroke="#b98b45"
                strokeWidth="1.2"
              />
              <circle cx={fx0 + 16.5} cy={fy0 + 28} r="3.4" fill={isOpen ? "#d9302a" : "#b98b45"} stroke="#1d1e22" strokeWidth="0.6" />
              <circle cx={fx0 + 16.5} cy={fy0 + 36} r="1.3" fill="#b98b45" />
            </g>
          );
        })}
      </svg>

      {activeCert && (
        <div className="mt-2 w-full rounded-[4px] border border-[#1d1e22]/15 border-t-2 border-t-[#d9302a] bg-white px-3 py-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] font-semibold tracking-[0.12em] text-[#d9302a]">
              {activeCert.code} · CERTIFICATE
            </span>
            <span className="font-mono text-[9px] text-[#7a7d85]">{activeCert.period}</span>
          </div>
          <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#1d1e22]">
            {activeCert.title}
          </p>
          <p className="mt-0.5 font-mono text-[9.5px] text-[#7a7d85]">{activeCert.issuer}</p>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
        {labels.map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            onClick={() => toggle(idx)}
            className={`rounded-sm px-2 py-0.5 font-mono text-[9.5px] tracking-[0.08em] transition ${
              openIdx === idx
                ? "bg-[#d9302a] text-[#f6f5f2]"
                : "border border-[#1d1e22]/20 bg-[#ecebe7] text-[#1d1e22] hover:border-[#d9302a]"
            }`}
          >
            {lbl}
          </button>
        ))}
        <button
          type="button"
          onClick={closeAll}
          className="inline-flex items-center gap-1 rounded-sm bg-[#1d1e22] px-2 py-0.5 font-mono text-[9.5px] text-[#f6f5f2] hover:bg-[#d9302a]"
        >
          <FolderClosed className="h-2.5 w-2.5" /> CLOSE ALL
        </button>
      </div>
    </div>
  );
}

/* 5. Reference-Grade Desk-Mat Isometric Printer + Sequential In-Depth 6-Project Spec Printout */
function PrinterGadget() {
  const { playPrinterFeed } = useSound();
  const [projectIdx, setProjectIdx] = useState(0);
  const [feedStep, setFeedStep] = useState<0 | 1>(1);
  const [printing, setPrinting] = useState(false);

  const currentProject = PORTFOLIO_PROJECTS[projectIdx];

  const printSheet = () => {
    if (printing) return;
    playPrinterFeed();
    setPrinting(true);
    setFeedStep(0);
    setProjectIdx((prev) => (prev + 1) % PORTFOLIO_PROJECTS.length);
    window.setTimeout(() => {
      setFeedStep(1);
    }, 55);
    window.setTimeout(() => {
      setPrinting(false);
    }, 950);
  };

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={printSheet}
        data-cursor="PRINT PROJECT"
        className="relative h-40 w-full cursor-pointer overflow-hidden"
      >
        <svg viewBox="0 0 280 185" className="h-full w-full select-none">
          <defs>
            <clipPath id="desk-printer-clip">
              <polygon points="102,82 162,106 116,138 56,114" />
            </clipPath>
          </defs>

          {/* Rounded Isometric Desk Pad / Mat */}
          <polygon points="24,104 128,44 256,94 152,162" fill="#f6f5f2" stroke="#1d1e22" strokeWidth="1.2" />
          <polygon points="24,104 152,162 152,168 24,110" fill="#d9d6ce" stroke="#1d1e22" strokeWidth="0.9" />
          <polygon points="152,162 256,94 256,100 152,168" fill="#c8c4bb" stroke="#1d1e22" strokeWidth="0.9" />
          <polygon points="118,139 148,152 156,147 126,134" fill="#c99649" stroke="#1d1e22" strokeWidth="0.8" />

          {/* Dark Catch Tray Extending Down-Left on Mat */}
          <polygon points="56,114 106,84 158,105 108,136" fill="#22252d" stroke="#121316" strokeWidth="1.2" />

          {/* Compact White/Cream Isometric Printer Cube */}
          <polygon points="104,54 166,78 166,108 104,84" fill="#ecebe7" stroke="#1d1e22" strokeWidth="1.1" />
          <polygon points="108,65 117,69 117,80 108,76" fill="#d9302a" />
          <polygon points="114,84 158,101 158,105 114,88" fill="#121316" />

          <polygon points="166,78 202,55 202,85 166,108" fill="#dcdad2" stroke="#1d1e22" strokeWidth="1.1" />
          <polygon points="104,54 140,31 202,55 166,78" fill="#f6f5f2" stroke="#1d1e22" strokeWidth="1.1" />

          {/* Top Paper Hopper + White Paper Stack */}
          <polygon points="122,40 144,26 172,37 150,51" fill="#1d1e22" stroke="#121316" strokeWidth="1" />
          <polygon
            points="127,39 144,28 166,37 149,48"
            fill="#ffffff"
            stroke="#1d1e22"
            strokeWidth="0.8"
            style={{
              transform: printing ? "translateY(2px)" : "translateY(0px)",
              transition: "transform 350ms ease-out",
            }}
          />

          {/* Angled OLED Status Display */}
          <polygon points="148,58 163,49 178,55 163,64" fill="#121316" />
          <g transform="matrix(0.84, -0.52, 0.85, 0.34, 155, 59)">
            <text x="0" y="0" fill={printing ? "#22c55e" : "#d9302a"} fontSize="5.5" fontFamily="monospace" fontWeight="bold">
              {printing ? "PRINT" : "READY"}
            </text>
          </g>

          {/* Red Tactile Top Print Button */}
          <ellipse cx="182" cy="54" rx="5.5" ry="3.5" fill="#d9302a" stroke="#121316" strokeWidth="0.8" />

          {/* Extruding Printed Card Aligned Cleanly Inside Catch Tray */}
          <g clipPath="url(#desk-printer-clip)">
            <g
              style={{
                transform: feedStep === 0 ? "translate(26px, -17px)" : "translate(0px, 0px)",
                transition:
                  feedStep === 1
                    ? "transform 820ms cubic-bezier(0.2, 0.9, 0.25, 1)"
                    : "none",
              }}
            >
              <polygon
                points="106,86 154,105 114,131 66,112"
                fill="#ffffff"
                stroke="#1d1e22"
                strokeWidth="1"
              />
              {/* Exact parallel isometric matrix inside paper bounds */}
              <g transform="matrix(0.88, 0.35, -0.75, 0.49, 108, 92)">
                <text x="1" y="5" fill="#d9302a" fontSize="4.6" fontFamily="monospace" fontWeight="bold">
                  0{projectIdx + 1}/0{PORTFOLIO_PROJECTS.length} · {currentProject.code}
                </text>
                <text x="1" y="13" fill="#1d1e22" fontSize="4.8" fontFamily="sans-serif" fontWeight="bold">
                  {currentProject.title.length > 16
                    ? `${currentProject.title.slice(0, 15)}…`
                    : currentProject.title}
                </text>
                <text x="1" y="20" fill="#4b5563" fontSize="3.6" fontFamily="monospace">
                  {currentProject.tags.slice(0, 2).join(" · ").slice(0, 20)}
                </text>
                <text x="1" y="27" fill="#7a7d85" fontSize="3.3" fontFamily="monospace">
                  {currentProject.subtitle.slice(0, 20)}
                </text>
                <line x1="1" y1="32" x2="42" y2="32" stroke="#d9302a" strokeWidth="0.9" strokeOpacity="0.6" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <button
        type="button"
        onClick={printSheet}
        className="mt-2.5 inline-flex items-center gap-1.5 rounded-sm bg-[#1d1e22] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f6f5f2] transition hover:bg-[#d9302a]"
      >
        <PrinterIcon className="h-3 w-3" />
        {printing
          ? "PRINTING..."
          : `PRINT NEXT PROJECT (0${projectIdx + 1}/0${PORTFOLIO_PROJECTS.length})`}
      </button>
    </div>
  );
}

export function IsometricGadget({ type }: { type: GadgetType }) {
  switch (type) {
    case "terminal":
      return <TerminalGadget />;
    case "gauge":
      return <GaugeGadget />;
    case "rack":
      return <RackGadget />;
    case "cabinet":
      return <CabinetGadget />;
    case "printer":
      return <PrinterGadget />;
  }
}
