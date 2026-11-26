import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function LogoIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="vf-cyan-indigo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id="vf-glow" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>

      {/* Outer CV bounding sensor reticle */}
      <path d="M 15 28 L 15 15 L 28 15" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      <path d="M 85 28 L 85 15 L 72 15" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      <path d="M 15 72 L 15 85 L 28 85" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      <path d="M 85 72 L 85 85 L 72 85" stroke="#00E5FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />

      {/* Main Stylized Letter V (Dual Road Highway Lanes converging) */}
      <path
        d="M 22 24 L 50 82 L 78 24"
        stroke="url(#vf-cyan-indigo)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Inner Flowing Traffic Line */}
      <path
        d="M 34 26 L 50 68 L 66 26"
        stroke="url(#vf-glow)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />

      {/* Road Lane Center Dashes */}
      <line x1="50" y1="30" x2="50" y2="40" stroke="#F8FAFC" strokeWidth="2.5" strokeDasharray="3 3" />
      <line x1="50" y1="46" x2="50" y2="56" stroke="#F8FAFC" strokeWidth="2.5" strokeDasharray="3 3" />

      {/* Target Focus Dot (Vehicle Detection Sensor) */}
      <circle cx="50" cy="82" r="4" fill="#00E5FF" />
      <circle cx="50" cy="82" r="8" stroke="#00E5FF" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

export default function Logo({ className = "", size = "md", showText = true }: LogoProps) {
  const sizeMap = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-12 h-12"
  };

  const textMap = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-2xl"
  };

  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      <div className="relative p-1 rounded-xl bg-[#101925]/90 border border-cyan-500/30 group-hover:border-cyan-400 group-hover:shadow-[0_0_15px_rgba(0,229,255,0.35)] transition-all duration-300">
        <LogoIcon className={sizeMap[size]} />
      </div>
      {showText && (
        <div className="flex items-center gap-1.5 font-bold tracking-tight">
          <span className={`font-['Space_Grotesk'] text-white ${textMap[size]} tracking-wider`}>
            VISION<span className="text-[#00E5FF]">FLOW</span>
          </span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 text-[#00E5FF] border border-cyan-500/40 font-semibold tracking-widest">
            AI
          </span>
        </div>
      )}
    </Link>
  );
}
