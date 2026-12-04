"use client";

import { motion } from "framer-motion";

// Feste Positionen (statt Zufall) – so stimmen Server- und Browser-Darstellung überein
const particles = [
  { top: "12%", left: "18%" },
  { top: "28%", left: "82%" },
  { top: "47%", left: "8%" },
  { top: "63%", left: "64%" },
  { top: "78%", left: "30%" },
  { top: "88%", left: "88%" },
].map((p, i) => ({ ...p, duration: 10 + i * 2, delay: i * 1.5 }));

export default function BackgroundSystem() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-background">
      {/* Texturen */}
      <div className="absolute inset-0 noise opacity-[0.03]" />
      <div className="absolute inset-0 fabric-pattern opacity-[0.02]" />

      {/* Weiche Farbflächen */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-accent-rose/[0.03] rounded-full blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent-indigo/[0.03] rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: "-2s" }} />

      {/* Geometrische Akzente */}
      <div className="absolute top-[20%] right-[10%] w-[400px] h-[400px] border border-black/[0.02] rounded-full" />
      <div className="absolute top-[15%] right-[15%] w-[400px] h-[400px] border border-black/[0.01] rounded-full rotate-45" />

      {/* Schwebende Partikel */}
      <div className="absolute inset-0">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.05, 0.1, 0.05], y: [0, -40, 0], x: [0, 20, 0] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
            className="absolute w-1 h-1 bg-accent-rose/20 rounded-full"
            style={{ top: p.top, left: p.left }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
    </div>
  );
}
