"use client";

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import QuantumField from './QuantumField';

export type Outcome = {
  title: string;
  description: string;
  moralVector: number; // -1..1
  creativity: number; // 0..1
};

export type Timeline = {
  id: string;
  seed: number;
  path: string[]; // choices taken
  outcome: Outcome;
};

export default function TimelinePane({ timeline, onBranch }: { timeline: Timeline; onBranch: (choice: string) => void; }) {
  const hue = useMemo(() => (Math.abs(timeline.outcome.moralVector) * 180 + timeline.outcome.creativity * 120) % 360, [timeline]);

  return (
    <div className="relative gridlines h-full w-full overflow-hidden">
      <QuantumField seed={timeline.seed} intensity={0.6 + timeline.outcome.creativity * 0.3} />

      <div className="relative z-10 h-full flex flex-col">
        <motion.div
          className="p-4 md:p-6"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="timeline-card rounded-xl p-4 md:p-6 shadow-glow">
            <h3 className="text-xl md:text-2xl font-semibold" style={{ color: `hsl(${hue}, 85%, 65%)` }}>{timeline.outcome.title}</h3>
            <p className="mt-2 text-sm md:text-base text-gray-300">{timeline.outcome.description}</p>
            <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
              <span>Ethics: {timeline.outcome.moralVector > 0 ? 'Altruistic' : timeline.outcome.moralVector < 0 ? 'Self-Serving' : 'Neutral'}</span>
              <span>Creativity: {(timeline.outcome.creativity * 100).toFixed(0)}%</span>
              <span>Depth: {timeline.path.length}</span>
            </div>
          </div>
        </motion.div>

        <div className="mt-auto p-4 md:p-6">
          <div className="timeline-card rounded-xl p-3 md:p-4">
            <h4 className="font-medium text-sm md:text-base text-gray-200">Branch again</h4>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => onBranch('A')} className="rounded-lg bg-indigo-600/70 hover:bg-indigo-500 transition px-3 py-2 text-sm">
                Choose A
              </button>
              <button onClick={() => onBranch('B')} className="rounded-lg bg-pink-600/70 hover:bg-pink-500 transition px-3 py-2 text-sm">
                Choose B
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
