import React from "react";
import Link from "next/link";
import Logo from "./Logo";
import { Mail, Shield, Cpu, Activity } from "lucide-react";

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-cyan-500/15 bg-[#05070B] text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand and Mission */}
          <div className="space-y-4 md:col-span-1">
            <Logo size="md" />
            <p className="text-xs leading-relaxed text-slate-400">
              AI-Powered Intelligent Traffic Monitoring System. Real-time vehicle detection, multi-object tracking, and adaptive mobility intelligence.
            </p>
            <div className="text-[11px] font-mono text-cyan-400">
              SEE BEYOND TRAFFIC.
            </div>
          </div>

          {/* Core Navigation */}
          <div>
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-white mb-3">
              Application Modules
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-cyan-400 transition-colors">Traffic Analytics Dashboard</Link></li>
              <li><Link href="/detection" className="hover:text-cyan-400 transition-colors">AI Detection Lab</Link></li>
              <li><Link href="/monitoring" className="hover:text-cyan-400 transition-colors">Live Webcam Monitoring</Link></li>
              <li><Link href="/heatmap" className="hover:text-cyan-400 transition-colors">Traffic Heatmap</Link></li>
              <li><Link href="/smart-signal" className="hover:text-cyan-400 transition-colors">Signal Simulator</Link></li>
              <li><Link href="/reports" className="hover:text-cyan-400 transition-colors">Reports & History</Link></li>
            </ul>
          </div>

          {/* Technical Documentation */}
          <div>
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-white mb-3">
              Engineering & Architecture
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/project" className="hover:text-cyan-400 transition-colors">Case Study Portfolio</Link></li>
              <li><Link href="/architecture" className="hover:text-cyan-400 transition-colors">Interactive Architecture</Link></li>
              <li><Link href="/docs" className="hover:text-cyan-400 transition-colors">Technical API Specs</Link></li>
              <li><Link href="/about" className="hover:text-cyan-400 transition-colors">Developer Profile</Link></li>
            </ul>
          </div>

          {/* Developer Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-white mb-3">
              Developer & Academic
            </h4>
            <div className="p-3 rounded-xl bg-[#101925] border border-cyan-500/20 text-xs space-y-1">
              <div className="font-semibold text-white">Chandhru M</div>
              <div className="text-[11px] text-cyan-400">Computer Science Engineering Student</div>
              <div className="text-[11px] text-slate-400">Sri Krishna College of Technology, Coimbatore</div>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.linkedin.com/in/chandhru-m"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 transition-colors"
                title="LinkedIn Profile"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href="mailto:727824tucs044@skct.edu.in"
                className="p-2 rounded-lg bg-[#101925] border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 transition-colors"
                title="Institutional Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright and disclosures */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-slate-500">
          <div>
            © {new Date().getFullYear()} VisionFlow AI. Designed and Developed by <span className="text-slate-300 font-semibold">Chandhru M</span> (SKCT Coimbatore).
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Ultralytics YOLO + PyTorch
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-green-400" />
              Privacy-Conscious / No Facial Recognition
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
