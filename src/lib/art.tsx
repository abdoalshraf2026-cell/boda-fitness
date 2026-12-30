import React from "react";

type Pt = [number, number];
type Joints = { s: Pt; e: Pt; h: Pt; p: Pt; k: Pt; a: Pt };

function parse(str: string): Joints {
  const out: Record<string, Pt> = {};
  for (const part of str.trim().split(/\s+/)) {
    const [k, v] = part.split(":");
    const [x, y] = v.split(",").map(Number);
    out[k] = [x, y];
  }
  return out as unknown as Joints;
}

// Two keyframes per exercise archetype, drawn in a 200x200 box (side view).
const POSES: Record<string, [string, string]> = {
  "bench-press": ["s:78,118 e:74,140 h:78,150 p:112,126 k:128,108 a:140,132", "s:78,118 e:88,104 h:100,96 p:112,126 k:128,108 a:140,132"],
  "incline-bench-press": ["s:74,104 e:70,126 h:76,138 p:110,126 k:126,112 a:140,136", "s:74,104 e:84,90 h:96,82 p:110,126 k:126,112 a:140,136"],
  "chest-fly": ["s:82,120 e:64,132 h:52,140 p:114,126 k:130,112 a:142,136", "s:82,120 e:82,102 h:86,86 p:114,126 k:130,112 a:142,136"],
  "push-ups": ["s:64,120 e:64,146 h:64,168 p:112,124 k:136,146 a:156,168", "s:64,140 e:64,162 h:64,178 p:112,142 k:136,160 a:156,178"],
  "cable-crossover": ["s:96,86 e:112,96 h:128,100 p:98,124 k:100,156 a:100,184", "s:96,86 e:104,80 h:112,74 p:98,124 k:100,156 a:100,184"],
  "lat-pulldown": ["s:98,90 e:98,66 h:88,48 p:98,128 k:114,150 a:130,176", "s:98,90 e:98,74 h:92,62 p:98,128 k:114,150 a:130,176"],
  "seated-row": ["s:92,102 e:110,110 h:128,116 p:96,136 k:120,146 a:146,152", "s:92,102 e:104,96 h:118,90 p:96,136 k:120,146 a:146,152"],
  "pull-ups": ["s:100,78 e:92,58 h:84,40 p:100,118 k:104,152 a:108,184", "s:100,60 e:92,44 h:84,30 p:100,102 k:104,140 a:108,176"],
  "deadlift": ["s:96,84 e:96,110 h:96,132 p:96,120 k:96,152 a:96,184", "s:96,110 e:96,132 h:96,152 p:96,132 k:100,160 a:104,186"],
  "shoulder-press": ["s:98,86 e:82,72 h:72,56 p:98,124 k:100,156 a:100,184", "s:98,86 e:88,64 h:80,44 p:98,124 k:100,156 a:100,184"],
  "lateral-raises": ["s:98,88 e:84,104 h:74,118 p:98,126 k:100,156 a:100,184", "s:98,88 e:76,92 h:56,94 p:98,126 k:100,156 a:100,184"],
  "front-raises": ["s:98,88 e:86,110 h:78,128 p:98,126 k:100,156 a:100,184", "s:98,88 e:74,96 h:56,92 p:98,126 k:100,156 a:100,184"],
  "reverse-fly": ["s:96,92 e:80,100 h:66,106 p:96,128 k:100,158 a:100,184", "s:96,92 e:78,88 h:60,86 p:96,128 k:100,158 a:100,184"],
  "biceps-curl": ["s:98,90 e:98,112 h:100,132 p:98,126 k:100,156 a:100,184", "s:98,90 e:98,110 h:90,96 p:98,126 k:100,156 a:100,184"],
  "hammer-curl": ["s:98,90 e:98,112 h:100,132 p:98,126 k:100,156 a:100,184", "s:98,90 e:96,108 h:92,92 p:98,126 k:100,156 a:100,184"],
  "triceps-pushdown": ["s:96,90 e:104,108 h:110,126 p:96,126 k:98,156 a:98,184", "s:96,90 e:96,106 h:94,124 p:96,126 k:98,156 a:98,184"],
  "triceps-extension": ["s:98,88 e:98,66 h:98,44 p:98,126 k:100,156 a:100,184", "s:98,88 e:110,74 h:120,60 p:98,126 k:100,156 a:100,184"],
  "squats": ["s:98,80 e:98,104 h:98,122 p:98,122 k:98,152 a:98,184", "s:98,96 e:98,120 h:98,138 p:98,126 k:120,150 a:100,182"],
  "lunges": ["s:98,84 e:98,108 h:98,128 p:98,126 k:98,156 a:98,186", "s:98,96 e:98,118 h:98,136 p:98,130 k:130,150 a:140,184"],
  "leg-press": ["s:70,116 e:86,126 h:98,132 p:96,134 k:124,124 a:146,106", "s:70,116 e:86,126 h:98,132 p:96,134 k:130,110 a:156,96"],
  "leg-curl": ["s:78,124 e:92,136 h:104,146 p:110,130 k:132,146 a:150,124", "s:78,124 e:92,136 h:104,146 p:110,130 k:126,160 a:132,182"],
  "calf-raises": ["s:98,84 e:98,108 h:98,126 p:98,126 k:98,156 a:98,186", "s:98,78 e:98,102 h:98,120 p:98,120 k:98,150 a:98,172"],
  "plank": ["s:62,124 e:62,150 h:62,172 p:112,126 k:138,146 a:160,166", "s:62,126 e:62,152 h:62,174 p:112,128 k:138,148 a:160,168"],
  "crunches": ["s:76,132 e:86,116 h:96,104 p:110,140 k:132,128 a:150,148", "s:86,122 e:96,110 h:106,100 p:110,140 k:132,128 a:150,148"],
  "dead-bug": ["s:80,130 e:80,108 h:84,88 p:112,132 k:112,108 a:116,88", "s:80,130 e:80,110 h:80,92 p:112,132 k:136,120 a:158,112"],
  "leg-raises": ["s:72,140 e:88,150 h:104,158 p:108,140 k:132,140 a:156,140", "s:72,140 e:88,150 h:104,158 p:108,140 k:120,110 a:132,80"],
  "walking": ["s:98,86 e:94,110 h:90,132 p:98,126 k:84,154 a:74,184", "s:98,86 e:102,110 h:106,132 p:98,126 k:112,154 a:122,184"],
  "running": ["s:98,84 e:88,106 h:80,124 p:98,124 k:78,144 a:70,168", "s:98,84 e:108,104 h:116,120 p:98,124 k:118,140 a:132,158"],
  "cycling": ["s:86,92 e:98,110 h:110,118 p:96,126 k:78,144 a:68,166", "s:86,92 e:98,110 h:110,118 p:96,126 k:92,148 a:70,160"],
  "jump-rope": ["s:98,86 e:86,106 h:78,124 p:98,126 k:96,154 a:92,182", "s:98,76 e:86,96 h:78,114 p:98,116 k:96,146 a:92,174"],
  "swimming": ["s:76,120 e:92,108 h:108,96 p:118,124 k:142,116 a:164,110", "s:76,124 e:94,128 h:112,132 p:118,126 k:142,132 a:164,138"],
  "glute-bridge": ["s:78,140 e:94,150 h:110,158 p:110,140 k:132,126 a:152,140", "s:78,140 e:94,150 h:110,158 p:110,124 k:132,120 a:152,140"],
  "mountain-climbers": ["s:64,120 e:64,146 h:64,168 p:112,124 k:132,146 a:156,166", "s:64,120 e:64,146 h:64,168 p:112,124 k:104,150 a:86,166"],
  "wall-sit": ["s:84,92 e:84,116 h:84,136 p:84,130 k:116,130 a:116,160", "s:84,96 e:84,120 h:84,140 p:84,134 k:118,132 a:118,162"],
  "burpees": ["s:96,84 e:96,108 h:96,126 p:96,126 k:96,156 a:96,184", "s:66,128 e:66,152 h:66,172 p:112,130 k:136,150 a:158,170"],
  "superman": ["s:72,132 e:88,140 h:104,148 p:110,134 k:130,140 a:150,146", "s:68,124 e:86,134 h:104,142 p:110,134 k:130,140 a:150,146"],
  "bird-dog": ["s:82,124 e:82,146 h:82,166 p:112,126 k:112,150 a:112,172", "s:82,124 e:66,112 h:50,102 p:112,126 k:132,140 a:152,152"],
  "side-plank": ["s:100,118 e:100,140 h:100,160 p:112,132 k:134,146 a:156,160", "s:100,110 e:100,134 h:100,156 p:112,126 k:134,140 a:156,156"],
  "step-ups": ["s:98,86 e:98,108 h:98,126 p:98,126 k:98,154 a:98,182", "s:98,80 e:98,102 h:98,120 p:98,120 k:120,140 a:120,158"],
  "cat-cow": ["s:78,128 e:78,148 h:78,168 p:112,130 k:136,142 a:158,156", "s:78,120 e:78,142 h:78,162 p:112,136 k:136,150 a:158,164"],
  "hip-flexor-stretch": ["s:98,100 e:98,122 h:98,140 p:98,132 k:126,148 a:140,176", "s:98,104 e:98,126 h:98,144 p:98,136 k:120,158 a:132,184"],
  "hamstring-stretch": ["s:98,92 e:98,116 h:98,136 p:98,128 k:98,156 a:98,184", "s:96,110 e:88,132 h:80,152 p:98,130 k:98,158 a:98,186"],
  "childs-pose": ["s:76,126 e:92,140 h:108,152 p:112,138 k:136,152 a:158,164", "s:76,130 e:92,144 h:108,156 p:112,142 k:136,156 a:158,168"],
  "high-knees": ["s:98,84 e:88,106 h:80,124 p:98,124 k:112,132 a:120,160", "s:98,84 e:108,104 h:116,120 p:98,124 k:78,132 a:70,160"],
  "jump-squats": ["s:98,88 e:98,112 h:98,130 p:98,128 k:100,156 a:100,184", "s:98,66 e:88,84 h:80,100 p:98,110 k:84,134 a:76,158"],
};

function Figure({ j, color = "#39D98A", opacity = 1 }: { j: Joints; color?: string; opacity?: number }) {
  const head: Pt = [j.s[0] + 2, j.s[1] - 14];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={opacity}>
      <circle cx={head[0]} cy={head[1]} r={9} fill={color} stroke="none" />
      <line x1={j.s[0]} y1={j.s[1]} x2={j.p[0]} y2={j.p[1]} />
      <line x1={j.s[0]} y1={j.s[1]} x2={j.e[0]} y2={j.e[1]} />
      <line x1={j.e[0]} y1={j.e[1]} x2={j.h[0]} y2={j.h[1]} />
      <line x1={j.p[0]} y1={j.p[1]} x2={j.k[0]} y2={j.k[1]} />
      <line x1={j.k[0]} y1={j.k[1]} x2={j.a[0]} y2={j.a[1]} />
    </g>
  );
}

function Equipment({ eq, j }: { eq: string; j: Joints }) {
  const line = "#FF9F43";
  if (eq === "barbell" || eq === "machine" || eq === "cable") {
    return (
      <g stroke={line} strokeWidth={4} strokeLinecap="round">
        <line x1={j.h[0] - 34} y1={j.h[1]} x2={j.h[0] + 34} y2={j.h[1]} />
        <circle cx={j.h[0] - 34} cy={j.h[1]} r={6} fill={line} stroke="none" />
        <circle cx={j.h[0] + 34} cy={j.h[1]} r={6} fill={line} stroke="none" />
      </g>
    );
  }
  if (eq === "dumbbell") {
    return (
      <g stroke={line} strokeWidth={4}>
        <line x1={j.h[0] - 12} y1={j.h[1] - 4} x2={j.h[0] + 12} y2={j.h[1] - 4} />
        <rect x={j.h[0] - 16} y={j.h[1] - 9} width={7} height={11} fill={line} stroke="none" />
        <rect x={j.h[0] + 9} y={j.h[1] - 9} width={7} height={11} fill={line} stroke="none" />
      </g>
    );
  }
  return null;
}

export function ExerciseArt({
  slug,
  eq = "bodyweight",
  size = 200,
  variant = "detail",
  className = "",
}: {
  slug: string;
  eq?: string;
  size?: number;
  variant?: "detail" | "card";
  className?: string;
}) {
  const frames = POSES[slug] || POSES["squats"];
  const a = parse(frames[0]);
  const b = parse(frames[1]);
  const benchLike = /bench|fly|leg-press|leg-curl|seated-row|cable/.test(slug);

  if (variant === "card") {
    return (
      <svg viewBox="0 0 200 200" width="100%" height="100%" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={`g-${slug}`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#39D98A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#101114" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill={`url(#g-${slug})`} />
        {benchLike && <rect x="60" y="128" width="90" height="8" rx="3" fill="#2C3038" />}
        <line x1="20" y1="188" x2="180" y2="188" stroke="#2C3038" strokeWidth="3" />
        <Figure j={b} />
        <Equipment eq={eq} j={b} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`gd-${slug}`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#39D98A" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#101114" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#gd-${slug})`} />
      {benchLike && <rect x="60" y="128" width="90" height="8" rx="3" fill="#2C3038" />}
      <line x1="20" y1="188" x2="180" y2="188" stroke="#2C3038" strokeWidth="3" />
      <Figure j={a} opacity={0.35} />
      <Figure j={b} />
      <Equipment eq={eq} j={b} />
      <path d="M92 26 L108 26 M102 20 L108 26 L102 32" stroke="#FF9F43" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
