"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Citizen, DISTRICTS, DistrictId, Nation } from "@/lib/types";
import { Plus, Minus, RotateCcw } from "lucide-react";

interface IsometricCityCanvasProps {
  nation: Nation;
  activeDistrict: DistrictId | null;
  onSelectDistrict: (district: DistrictId) => void;
  onSelectCitizen: (citizen: Citizen) => void;
}

interface Waypoint {
  x: number;
  y: number;
}

const DISTRICT_ANCHORS: Record<DistrictId, Waypoint> = {
  plaza: { x: 600, y: 265 },
  lounge: { x: 465, y: 225 },
  market: { x: 750, y: 245 },
  library: { x: 245, y: 390 },
  amphitheater: { x: 455, y: 390 },
  workshop: { x: 745, y: 390 },
  observatory: { x: 950, y: 455 },
};

const WALK_LOOP: Waypoint[] = [
  { x: 495, y: 275 },
  { x: 600, y: 215 },
  { x: 705, y: 275 },
  { x: 760, y: 355 },
  { x: 685, y: 400 },
  { x: 525, y: 400 },
  { x: 455, y: 355 },
  { x: 485, y: 295 },
];

export function IsometricCityCanvas({
  nation,
  activeDistrict,
  onSelectDistrict,
  onSelectCitizen,
}: IsometricCityCanvasProps) {
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictId | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [tick, setTick] = useState(0);

  // Smooth gentle walking animation for citizens along city walkways
  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 10000);
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const badgeCounts = useMemo(() => {
    const activeProposals = nation.proposals.filter((p) => p.status === "active").length;
    const openElections = nation.elections.filter((e) => e.status === "open").length;
    return {
      plaza: nation.leadership.length,
      library: nation.constitution.length,
      amphitheater: activeProposals + openElections,
      observatory: nation.transactions.length,
      workshop: nation.projects.filter((p) => p.status !== "completed").length,
      market: nation.businesses.length,
      lounge: nation.citizens.length,
    };
  }, [nation]);

  const citizenPositions = useMemo(() => {
    return nation.citizens.slice(0, 10).map((citizen, idx) => {
      const anchor = DISTRICT_ANCHORS[citizen.district] ?? DISTRICT_ANCHORS.plaza;
      const loopPoint = WALK_LOOP[idx % WALK_LOOP.length];
      const nextLoopPoint = WALK_LOOP[(idx + 1) % WALK_LOOP.length];
      const phase = ((tick * 0.015 + idx * 0.37) % 2);
      const t = phase <= 1 ? phase : 2 - phase;
      // Blend slightly between home district and central promenade so citizens stroll organically
      const baseX = anchor.x * 0.65 + loopPoint.x * 0.35;
      const baseY = anchor.y * 0.65 + loopPoint.y * 0.35;
      const targetX = anchor.x * 0.45 + nextLoopPoint.x * 0.55;
      const targetY = anchor.y * 0.45 + nextLoopPoint.y * 0.55;
      const x = baseX + (targetX - baseX) * t;
      const y = baseY + (targetY - baseY) * t;
      return { citizen, x, y };
    });
  }, [nation.citizens, tick]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-interactive='true']")) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({
      x: Math.max(-240, Math.min(240, dragStart.current.panX + dx)),
      y: Math.max(-160, Math.min(160, dragStart.current.panY + dy)),
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const buildingClass = (id: DistrictId) =>
    `iso-building ${activeDistrict === id ? "iso-building-active" : ""}`;

  const hoveredMeta = hoveredDistrict ? DISTRICTS[hoveredDistrict] : null;

  return (
    <div
      className={`relative h-full w-full select-none overflow-hidden ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Subtle warm radial atmosphere */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, #fbf6ec 0%, #f1e7d5 58%, #e5d6be 100%)",
        }}
      />

      {/* Interactive isometric SVG world */}
      <div
        className="flex h-full w-full items-center justify-center transition-transform duration-150 ease-out"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      >
        <svg
          viewBox="0 0 1200 720"
          className="h-full w-full max-h-full max-w-full"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={`Isometric digital city map of ${nation.name}`}
        >
          <defs>
            {/* Isometric grid pattern */}
            <pattern
              id="isoGrid"
              width="64"
              height="37"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 64 18.5 L 32 37 L 0 18.5 Z"
                fill="none"
                stroke="#d6c7ae"
                strokeWidth="0.7"
                opacity="0.55"
              />
            </pattern>

            {/* Glowing cyan filters */}
            <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="softShadow" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow
                dx="0"
                dy="8"
                stdDeviation="6"
                floodColor="#473c2e"
                floodOpacity="0.18"
              />
            </filter>

            <linearGradient id="warmGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0.68" />
            </linearGradient>

            <linearGradient id="cyanGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.72" />
            </linearGradient>

            <linearGradient id="stoneTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#faf4e8" />
              <stop offset="100%" stopColor="#e8dcc8" />
            </linearGradient>

            <linearGradient id="stoneLeft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e4d6be" />
              <stop offset="100%" stopColor="#d2c0a3" />
            </linearGradient>

            <linearGradient id="stoneRight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d5c4a8" />
              <stop offset="100%" stopColor="#bfa989" />
            </linearGradient>

            <radialGradient id="beaconOrb" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#67e8f9" />
              <stop offset="80%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.2" />
            </radialGradient>

            <radialGradient id="plazaHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#22d3ee" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground plane */}
          <rect x="0" y="0" width="1200" height="720" fill="url(#isoGrid)" />

          {/* ==================== ISOMETRIC PATHWAYS & GLOWING CYAN CONDUITS ==================== */}
          <g id="city-roads">
            {/* Base sandstone avenue network */}
            <g stroke="#d8c9b0" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Main NW - SE boulevard */}
              <path d="M 140 100 L 1090 650" />
              {/* Main NE - SW boulevard */}
              <path d="M 1060 95 L 110 645" />
              {/* Outer upper cross-walks */}
              <path d="M 270 365 L 600 175 L 930 365" />
              {/* Outer lower cross-walks */}
              <path d="M 270 365 L 600 555 L 930 365" />
            </g>

            {/* Lighter inner walkway pavement */}
            <g stroke="#f6efe2" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M 140 100 L 1090 650" />
              <path d="M 1060 95 L 110 645" />
              <path d="M 270 365 L 600 175 L 930 365" />
              <path d="M 270 365 L 600 555 L 930 365" />
            </g>

            {/* Glowing cyan energy curb lines */}
            <g stroke="#22d3ee" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.82" filter="url(#cyanGlow)">
              <path d="M 155 108 L 1075 642" />
              <path d="M 1045 104 L 125 636" />
              <path d="M 270 365 L 600 175 L 930 365 L 600 555 Z" />
            </g>

            {/* Animated flowing light pulses along avenues */}
            <g stroke="#e0faff" strokeWidth="2" strokeLinecap="round" fill="none" className="animate-energy-flow">
              <path d="M 155 108 L 1075 642" />
              <path d="M 1045 104 L 125 636" />
              <path d="M 270 365 L 600 175 L 930 365 L 600 555 Z" />
            </g>

            {/* Warm amber circular intersection nodes (echoing reference image) */}
            {[
              { x: 435, y: 270 },
              { x: 765, y: 270 },
              { x: 435, y: 460 },
              { x: 765, y: 460 },
              { x: 600, y: 175 },
              { x: 600, y: 555 },
              { x: 270, y: 365 },
              { x: 930, y: 365 },
            ].map((node, i) => (
              <g key={i}>
                <ellipse
                  cx={node.x}
                  cy={node.y}
                  rx="24"
                  ry="14"
                  fill="#d8a86a"
                  stroke="#9c7340"
                  strokeWidth="1.2"
                  opacity="0.85"
                />
                <ellipse
                  cx={node.x}
                  cy={node.y}
                  rx="17"
                  ry="9.5"
                  fill="#e5bc84"
                  stroke="#fff5e0"
                  strokeWidth="0.9"
                />
              </g>
            ))}
          </g>

          {/* Decorative trees & civic greenery */}
          <g id="city-greenery">
            {[
              [82, 232, 1],
              [125, 290, 0.85],
              [285, 118, 0.9],
              [485, 130, 0.78],
              [705, 132, 0.85],
              [992, 110, 0.92],
              [1128, 305, 1],
              [1092, 365, 0.82],
              [65, 495, 0.95],
              [118, 578, 0.9],
              [282, 622, 0.85],
              [522, 610, 0.8],
              [708, 608, 0.88],
              [1112, 575, 0.95],
            ].map(([tx, ty, s], i) => (
              <IsoTree key={i} x={tx} y={ty} scale={s} />
            ))}
          </g>

          {/* ==================== 1. SOCIAL LOUNGE & CAFE (TOP-LEFT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("lounge")}
            onClick={() => onSelectDistrict("lounge")}
            onMouseEnter={() => setHoveredDistrict("lounge")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Base courtyard slab */}
            <polygon
              points="180,190 365,86 485,156 300,260"
              fill="#e6d9c3"
              stroke="#5c5247"
              strokeWidth="1.6"
            />
            {/* Warm Cafe Pavilion (left wing) */}
            <g>
              <polygon points="105,160 198,108 278,154 185,206" fill="#fde68a" stroke="#4a4035" strokeWidth="1.6" />
              <polygon points="105,160 185,206 185,264 105,218" fill="url(#warmGlass)" stroke="#4a4035" strokeWidth="1.6" />
              <polygon points="185,206 278,154 278,212 185,264" fill="#d9913b" opacity="0.88" stroke="#4a4035" strokeWidth="1.6" />
              {/* Roof glass ribs */}
              <line x1="135" y1="143" x2="215" y2="189" stroke="#785020" strokeWidth="1.1" />
              <line x1="166" y1="126" x2="246" y2="172" stroke="#785020" strokeWidth="1.1" />
              {/* Mullions */}
              <line x1="145" y1="183" x2="145" y2="241" stroke="#4a4035" strokeWidth="1.2" />
              <line x1="232" y1="180" x2="232" y2="238" stroke="#4a4035" strokeWidth="1.2" />
            </g>
            {/* Main Social Lounge Building */}
            <g>
              {/* Left sandstone + glass wall */}
              <polygon points="290,145 385,198 385,256 290,203" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.7" />
              {/* Right wall */}
              <polygon points="385,198 475,146 475,204 385,256" fill="url(#stoneRight)" stroke="#3f3831" strokeWidth="1.7" />
              {/* Glass entrance on right wall */}
              <polygon points="398,197 446,169 446,220 398,248" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.2" />
              {/* Rooftop Lounge Terrace */}
              <polygon points="290,145 380,93 475,146 385,198" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.7" />
              {/* Cyan glass terrace railing */}
              <polygon points="298,143 380,96 467,145 385,192" fill="none" stroke="#22d3ee" strokeWidth="2.5" opacity="0.85" />
              {/* Rooftop sofa & table */}
              <polygon points="355,142 385,125 406,137 376,154" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
              <polygon points="388,155 404,146 416,153 400,162" fill="#f59e0b" stroke="#78350f" strokeWidth="0.9" />
            </g>
            <BuildingTag
              x={365}
              y={266}
              label="SOCIAL LOUNGE"
              badge={badgeCounts.lounge}
              active={activeDistrict === "lounge" || hoveredDistrict === "lounge"}
            />
          </g>

          {/* ==================== 2. GUILD & STUDIO ROW (TOP-RIGHT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("market")}
            onClick={() => onSelectDistrict("market")}
            onMouseEnter={() => setHoveredDistrict("market")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Art Studio (inner top-right) */}
            <g>
              <polygon points="710,126 815,66 912,122 807,182" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.7" />
              <polygon points="710,126 807,182 807,232 710,176" fill="url(#stoneLeft)" stroke="#3f3831" strokeWidth="1.7" />
              <polygon points="807,182 912,122 912,172 807,232" fill="url(#stoneRight)" stroke="#3f3831" strokeWidth="1.7" />
              {/* Sawtooth glowing skylights */}
              {[0, 1, 2].map((i) => (
                <polygon
                  key={i}
                  points={`${742 + i * 24},${116 - i * 10} ${784 + i * 24},${92 - i * 10} ${798 + i * 24},${100 - i * 10} ${756 + i * 24},${124 - i * 10}`}
                  fill="#fde68a"
                  stroke="#574a3a"
                  strokeWidth="1.1"
                />
              ))}
              {/* Gallery display window */}
              <polygon points="822,184 896,142 896,174 822,216" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.2" />
            </g>

            {/* Music & Maker Studio (outer right) */}
            <g>
              <polygon points="945,175 1045,118 1140,173 1040,230" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.7" />
              <polygon points="945,175 1040,230 1040,304 945,249" fill="url(#stoneLeft)" stroke="#3f3831" strokeWidth="1.7" />
              <polygon points="1040,230 1140,173 1140,247 1040,304" fill="url(#stoneRight)" stroke="#3f3831" strokeWidth="1.7" />
              {/* Warm cutaway recording room */}
              <polygon points="960,196 1026,234 1026,284 960,246" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.3" />
              <polyline
                points="968,225 978,220 986,238 996,218 1005,244 1018,236"
                fill="none"
                stroke="#fffbeb"
                strokeWidth="2"
              />
              {/* Cyan accent trim */}
              <line x1="1040" y1="230" x2="1140" y2="173" stroke="#22d3ee" strokeWidth="2.5" />
            </g>

            <BuildingTag
              x={898}
              y={260}
              label="GUILD & STUDIOS"
              badge={badgeCounts.market}
              active={activeDistrict === "market" || hoveredDistrict === "market"}
            />
          </g>

          {/* ==================== 3. CENTRAL PLAZA & BEACON SPIRE (CENTER) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("plaza")}
            onClick={() => onSelectDistrict("plaza")}
            onMouseEnter={() => setHoveredDistrict("plaza")}
            onMouseLeave={() => setHoveredDistrict(null)}
          >
            {/* Glowing aura */}
            <ellipse cx="600" cy="340" rx="150" ry="88" fill="url(#plazaHalo)" />

            {/* Outer circular terraced plaza */}
            <ellipse
              cx="600"
              cy="345"
              rx="126"
              ry="72"
              fill="#ebe0cd"
              stroke="#4a4035"
              strokeWidth="1.8"
            />
            <ellipse
              cx="600"
              cy="341"
              rx="108"
              ry="61"
              fill="#f8f2e6"
              stroke="#22d3ee"
              strokeWidth="3"
              filter="url(#cyanGlow)"
            />
            <ellipse
              cx="600"
              cy="337"
              rx="74"
              ry="41"
              fill="#e4d8c4"
              stroke="#5c5247"
              strokeWidth="1.4"
            />
            <ellipse
              cx="600"
              cy="335"
              rx="52"
              ry="29"
              fill="#cffafe"
              stroke="#06b6d4"
              strokeWidth="2"
            />

            {/* Sculptural futuristic Capitol Beacon Spire */}
            <g filter="url(#softShadow)">
              {/* Left curved buttress */}
              <path
                d="M 556 332 Q 574 285 578 210 L 589 216 Q 587 288 574 337 Z"
                fill="url(#stoneLeft)"
                stroke="#3f3831"
                strokeWidth="1.5"
              />
              {/* Right curved buttress */}
              <path
                d="M 644 332 Q 626 285 622 210 L 611 216 Q 613 288 626 337 Z"
                fill="url(#stoneRight)"
                stroke="#3f3831"
                strokeWidth="1.5"
              />
              {/* Central luminous cyan energy column */}
              <path
                d="M 588 334 L 591 182 L 609 182 L 612 334 Z"
                fill="url(#cyanGlass)"
                stroke="#0e7490"
                strokeWidth="1.4"
              />
              {/* Front arch */}
              <path
                d="M 578 338 Q 600 286 622 338 L 611 341 Q 600 308 589 341 Z"
                fill="#f6efe2"
                stroke="#3f3831"
                strokeWidth="1.3"
              />
              {/* Crown cradle */}
              <path
                d="M 574 176 L 584 140 L 594 150 L 590 184 Z"
                fill="#f6efe2"
                stroke="#3f3831"
                strokeWidth="1.4"
              />
              <path
                d="M 626 176 L 616 140 L 606 150 L 610 184 Z"
                fill="#dfd1ba"
                stroke="#3f3831"
                strokeWidth="1.4"
              />
              {/* Pulsing Energy Core Orb */}
              <circle
                cx="600"
                cy="158"
                r="22"
                fill="url(#beaconOrb)"
                filter="url(#cyanGlow)"
                className="animate-pulse-glow"
              />
              <circle cx="600" cy="158" r="11" fill="#ecfeff" opacity="0.92" />
            </g>

            {/* Nation emblem & Plaza Tag */}
            <BuildingTag
              x={600}
              y={428}
              label={`CENTRAL PLAZA · ${nation.name.toUpperCase()}`}
              badge={badgeCounts.plaza}
              active={activeDistrict === "plaza" || hoveredDistrict === "plaza"}
              highlight
            />
          </g>

          {/* ==================== 4. GRAND LIBRARY (BOTTOM-LEFT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("library")}
            onClick={() => onSelectDistrict("library")}
            onMouseEnter={() => setHoveredDistrict("library")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Roof */}
            <polygon points="85,425 182,370 264,418 167,473" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.8" />
            {/* Left tall glass facade with lit bookshelves */}
            <polygon points="85,425 167,473 167,610 85,562" fill="url(#stoneLeft)" stroke="#3f3831" strokeWidth="1.8" />
            <polygon points="94,442 158,479 158,592 94,555" fill="url(#warmGlass)" stroke="#4a4035" strokeWidth="1.2" />
            {/* Right tall glass facade */}
            <polygon points="167,473 264,418 264,555 167,610" fill="url(#stoneRight)" stroke="#3f3831" strokeWidth="1.8" />
            <polygon points="178,480 253,437 253,548 178,591" fill="url(#warmGlass)" stroke="#4a4035" strokeWidth="1.2" />

            {/* Floor grid & bookshelf stripes */}
            {[0, 1, 2].map((floor) => (
              <g key={floor} stroke="#5c4732" strokeWidth="1.3">
                <line
                  x1="94"
                  y1={474 + floor * 34}
                  x2="158"
                  y2={511 + floor * 34}
                />
                <line
                  x1="178"
                  y1={514 + floor * 34}
                  x2="253"
                  y2={471 + floor * 34}
                />
              </g>
            ))}
            {/* Vertical window mullions */}
            <line x1="126" y1="460" x2="126" y2="574" stroke="#5c4732" strokeWidth="1.2" />
            <line x1="215" y1="458" x2="215" y2="570" stroke="#5c4732" strokeWidth="1.2" />
            {/* Cyan rooftop skylight accent */}
            <polygon points="124,422 180,390 226,416 170,448" fill="#a5f3fc" stroke="#0891b2" strokeWidth="1.4" opacity="0.85" />

            <BuildingTag
              x={198}
              y={614}
              label="LIBRARY · CONSTITUTION"
              badge={badgeCounts.library}
              active={activeDistrict === "library" || hoveredDistrict === "library"}
            />
          </g>

          {/* ==================== 5. CIVIC AMPHITHEATER (MID-BOTTOM-LEFT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("amphitheater")}
            onClick={() => onSelectDistrict("amphitheater")}
            onMouseEnter={() => setHoveredDistrict("amphitheater")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Outer tiered stone bowl */}
            <ellipse cx="408" cy="492" rx="112" ry="66" fill="#d9cab0" stroke="#3f3831" strokeWidth="1.8" />
            <ellipse cx="408" cy="486" rx="102" ry="59" fill="#ece1ce" stroke="#5c5247" strokeWidth="1.3" />
            <ellipse cx="408" cy="486" rx="84" ry="48" fill="#dfd1ba" stroke="#5c5247" strokeWidth="1.2" />
            <ellipse cx="408" cy="487" rx="66" ry="37" fill="#efe5d5" stroke="#5c5247" strokeWidth="1.2" />
            <ellipse cx="408" cy="489" rx="46" ry="26" fill="#f7f1e5" stroke="#0891b2" strokeWidth="1.5" />
            {/* Open front cutout */}
            <polygon points="355,515 462,515 438,560 378,560" fill="#f1e7d5" opacity="0.72" />
            {/* Radial aisle lines */}
            <g stroke="#786b5c" strokeWidth="1">
              <line x1="408" y1="427" x2="408" y2="463" />
              <line x1="335" y1="451" x2="372" y2="473" />
              <line x1="481" y1="451" x2="444" y2="473" />
            </g>
            {/* Holographic Cyan Voting Stage */}
            <ellipse cx="408" cy="494" rx="28" ry="15" fill="#67e8f9" opacity="0.7" filter="url(#cyanGlow)" />
            <path
              d="M 392 492 L 408 456 L 424 492 Z"
              fill="#a5f3fc"
              opacity="0.65"
              className="animate-float-gentle"
            />

            <BuildingTag
              x={365}
              y={560}
              label="AMPHITHEATER · VOTES"
              badge={badgeCounts.amphitheater}
              active={activeDistrict === "amphitheater" || hoveredDistrict === "amphitheater"}
            />
          </g>

          {/* ==================== 6. MAKERS WORKSHOP (MID-BOTTOM-RIGHT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("workshop")}
            onClick={() => onSelectDistrict("workshop")}
            onMouseEnter={() => setHoveredDistrict("workshop")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Flat industrial roof */}
            <polygon points="695,435 818,364 934,432 811,503" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.8" />
            {/* Left cutaway glass workshop hall */}
            <polygon points="695,435 811,503 811,588 695,520" fill="url(#stoneLeft)" stroke="#3f3831" strokeWidth="1.8" />
            <polygon points="708,454 798,506 798,572 708,520" fill="url(#cyanGlass)" stroke="#0e7490" strokeWidth="1.4" />
            {/* Glowing fabrication workbenches inside */}
            <polygon points="722,512 752,496 774,509 744,525" fill="#ecfeff" stroke="#0891b2" strokeWidth="1.1" />
            <polygon points="746,530 774,515 790,525 762,540" fill="#fde68a" stroke="#b45309" strokeWidth="1.1" />
            {/* Right wall */}
            <polygon points="811,503 934,432 934,517 811,588" fill="url(#stoneRight)" stroke="#3f3831" strokeWidth="1.8" />
            {/* Side garage bay windows */}
            <polygon points="828,505 918,453 918,492 828,544" fill="#d6eef5" stroke="#3f3831" strokeWidth="1.2" />
            {/* Rooftop skylight frame */}
            <polygon points="748,430 816,391 882,429 814,468" fill="#e5d7bf" stroke="#5c5247" strokeWidth="1.3" />
            <polygon points="764,430 816,400 866,429 814,459" fill="#a5f3fc" opacity="0.7" />

            <BuildingTag
              x={846}
              y={588}
              label="WORKSHOP · PROJECTS"
              badge={badgeCounts.workshop}
              active={activeDistrict === "workshop" || hoveredDistrict === "workshop"}
            />
          </g>

          {/* ==================== 7. TREASURY OBSERVATORY (FAR-BOTTOM-RIGHT) ==================== */}
          <g
            data-interactive="true"
            className={buildingClass("observatory")}
            onClick={() => onSelectDistrict("observatory")}
            onMouseEnter={() => setHoveredDistrict("observatory")}
            onMouseLeave={() => setHoveredDistrict(null)}
            filter="url(#softShadow)"
          >
            {/* Cylindrical sandstone base */}
            <ellipse cx="1038" cy="602" rx="76" ry="43" fill="#cdbba0" stroke="#3f3831" strokeWidth="1.8" />
            <path
              d="M 962 552 L 962 602 A 76 43 0 0 0 1114 602 L 1114 552 Z"
              fill="url(#stoneLeft)"
              stroke="#3f3831"
              strokeWidth="1.8"
            />
            <ellipse cx="1038" cy="552" rx="76" ry="43" fill="url(#stoneTop)" stroke="#3f3831" strokeWidth="1.6" />
            {/* Glowing cyan ledger ring */}
            <ellipse
              cx="1038"
              cy="556"
              rx="66"
              ry="36"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="3"
              filter="url(#cyanGlow)"
            />
            {/* Observatory Dome */}
            <path
              d="M 976 550 A 62 60 0 0 1 1100 550 Z"
              fill="#f3eadb"
              stroke="#3f3831"
              strokeWidth="1.8"
            />
            {/* Dome shutter slit */}
            <path
              d="M 1018 494 Q 1038 518 1044 552 L 1062 548 Q 1054 512 1034 491 Z"
              fill="#94a3b8"
              stroke="#3f3831"
              strokeWidth="1.3"
            />
            {/* Telescope barrel */}
            <ellipse cx="1034" cy="516" rx="14" ry="11" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="1034" cy="516" r="6" fill="#ecfeff" />
            {/* Warm lit entrance windows */}
            <rect x="992" y="582" width="22" height="26" rx="3" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.2" />
            <rect x="1028" y="592" width="22" height="26" rx="3" fill="url(#warmGlass)" stroke="#3f3831" strokeWidth="1.2" />

            <BuildingTag
              x={1026}
              y={658}
              label="OBSERVATORY · ECONOMY"
              badge={badgeCounts.observatory}
              active={activeDistrict === "observatory" || hoveredDistrict === "observatory"}
            />
          </g>

          {/* ==================== ROAMING CITIZEN AVATARS ==================== */}
          <g id="roaming-citizens">
            {citizenPositions.map(({ citizen, x, y }) => (
              <g
                key={citizen.id}
                data-interactive="true"
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer transition-transform duration-200 hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCitizen(citizen);
                }}
              >
                {/* Ground shadow */}
                <ellipse cx="0" cy="4" rx="10" ry="5" fill="#3f3831" opacity="0.22" />
                {/* Body */}
                <path
                  d="M -6 -16 C -6 -20 6 -20 6 -16 L 7 -2 C 7 1 -7 1 -7 -2 Z"
                  fill={citizen.avatarColor}
                  stroke="#2c2825"
                  strokeWidth="1.4"
                />
                {/* Head */}
                <circle
                  cx="0"
                  cy="-24"
                  r="6.5"
                  fill="#fde6c9"
                  stroke="#2c2825"
                  strokeWidth="1.4"
                />
                {/* Hair / Cap accent */}
                <path
                  d="M -6 -25 A 6.5 6.5 0 0 1 6 -25 Z"
                  fill={citizen.isCurrentUser ? "#0284c7" : "#3f3831"}
                />
                {/* Floating Name Pill */}
                <g transform="translate(0, -37)">
                  <rect
                    x={-Math.max(22, citizen.name.length * 4.4 + 10)}
                    y="-10"
                    width={Math.max(44, citizen.name.length * 8.8 + 20)}
                    height="17"
                    rx="8.5"
                    fill={citizen.isCurrentUser ? "#0284c7" : "rgba(255,252,246,0.92)"}
                    stroke={citizen.isCurrentUser ? "#bae6fd" : "#9c9082"}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="1.5"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill={citizen.isCurrentUser ? "#ffffff" : "#2c2825"}
                  >
                    {citizen.isCurrentUser ? `${citizen.name} (You)` : citizen.name}
                  </text>
                </g>
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Hover district mini-tooltip */}
      {hoveredMeta && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-20 -translate-x-1/2 rounded-full border border-cyan-200/80 bg-[#fcf8f0]/95 px-4 py-1.5 text-xs font-medium text-stone-800 shadow-lg backdrop-blur-md">
          <span className="font-display font-bold text-cyan-800">{hoveredMeta.label}</span>
          <span className="mx-2 text-stone-400">·</span>
          <span>{hoveredMeta.subtitle}</span>
          <span className="ml-2 text-cyan-700 font-semibold">Click to enter →</span>
        </div>
      )}

      {/* Subtle zoom controls (offset from Next.js dev indicator) */}
      <div
        data-interactive="true"
        className="fixed bottom-5 left-16 z-20 flex items-center gap-1 rounded-full border border-stone-400/30 bg-[#fcf8f0]/90 p-1 shadow-md backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.12).toFixed(2))))}
          className="rounded-full p-1.5 text-stone-700 transition hover:bg-cyan-100 hover:text-cyan-900"
          title="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="font-mono-num min-w-[42px] text-center text-xs font-semibold text-stone-700">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.12).toFixed(2))))}
          className="rounded-full p-1.5 text-stone-700 transition hover:bg-cyan-100 hover:text-cyan-900"
          title="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="rounded-full p-1.5 text-stone-700 transition hover:bg-cyan-100 hover:text-cyan-900"
          title="Reset camera"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function IsoTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="14" ry="7" fill="#5c5247" opacity="0.18" />
      <rect x="-2.5" y="-12" width="5" height="14" rx="2" fill="#7c5d3f" stroke="#473829" strokeWidth="1" />
      <circle cx="0" cy="-21" r="14" fill="#8fa973" stroke="#465935" strokeWidth="1.3" />
      <circle cx="-5" cy="-24" r="7" fill="#a8c28c" opacity="0.7" />
    </g>
  );
}

function BuildingTag({
  x,
  y,
  label,
  badge,
  active,
  highlight = false,
}: {
  x: number;
  y: number;
  label: string;
  badge: number;
  active: boolean;
  highlight?: boolean;
}) {
  const width = Math.max(106, label.length * 6.8 + 26);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-width / 2}
        y="-12"
        width={width}
        height="22"
        rx="11"
        fill={
          active
            ? "#0891b2"
            : highlight
            ? "rgba(255, 252, 245, 0.96)"
            : "rgba(250, 245, 236, 0.92)"
        }
        stroke={active ? "#cffafe" : highlight ? "#06b6d4" : "#8b7f70"}
        strokeWidth={active || highlight ? "1.6" : "1.2"}
      />
      <text
        x={badge > 0 ? -6 : 0}
        y="2.5"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="0.06em"
        fill={active ? "#ffffff" : "#2f2a25"}
      >
        {label}
      </text>
      {badge > 0 && (
        <g transform={`translate(${width / 2 - 11}, -1)`}>
          <circle
            cx="0"
            cy="0"
            r="8.5"
            fill={active ? "#fef08a" : "#10b981"}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill={active ? "#0f172a" : "#ffffff"}
          >
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}
