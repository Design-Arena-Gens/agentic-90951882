"use client";

import { useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TimelinePane, { Timeline } from './TimelinePane';

function prng(seed: number) {
  let s = seed >>> 0;
  return () => (s = Math.imul(1664525, s) + 1013904223 >>> 0);
}

function toFloat(n: number) {
  return (n & 0xfffffff) / 0xfffffff;
}

function deriveOutcome(seed: number, path: string[]) {
  const rand = prng(seed);
  let acc = seed;
  for (const step of path) {
    acc ^= rand() ^ step.charCodeAt(0) * 7919;
    acc = (acc << 7) | (acc >>> 25);
  }
  const f1 = toFloat(acc ^ rand());
  const f2 = toFloat(acc ^ (rand() >>> 1));
  const moralVector = (f1 - 0.5) * 2; // -1..1
  const creativity = Math.max(0.05, Math.min(0.95, 0.3 + f2 * 0.7));
  const titles = [
    'The Garden of Forking Paths',
    'Ship of Theseus Refit',
    'Trolley with Quantum Tracks',
    'Canvas of Entangled Muses',
    'The Paradox of Choice',
    'Echoes in the Multiverse'
  ];
  const prompts = [
    'Your choice ripples into neighboring worlds, shifting values in subtle ways.',
    'Identity bends as components change; continuity becomes a matter of narrative.',
    'Tradeoffs redistribute harm and benefit across branching rails.',
    'Inspiration collapses from possibility into form—what is lost and gained?',
    'Freedom expands, yet attention fragments; meaning demands commitment.',
    'Each decision is a lens; the cosmos refracts accordingly.'
  ];
  const idx = Math.abs(acc) % titles.length;
  return {
    title: titles[idx],
    description: prompts[idx],
    moralVector,
    creativity
  };
}

export default function BranchSplit() {
  const counterRef = useRef(1);
  const makeTimeline = useCallback((seed: number, path: string[]): Timeline => ({
    id: `${seed}-${path.join('') || 'root'}-${counterRef.current++}`,
    seed,
    path,
    outcome: deriveOutcome(seed, path)
  }), []);

  const rootSeed = useMemo(() => Math.floor(Math.random() * 2 ** 31), []);
  const timelinesRef = useRef<Timeline[]>([makeTimeline(rootSeed, [])]);
  const versionRef = useRef(0);
  const rerender = useRef<Function>();

  const forceUpdate = useCallback(() => {
    versionRef.current++;
    rerender.current && rerender.current(versionRef.current);
  }, []);

  const onBranch = useCallback((idx: number, choice: string) => {
    const tl = timelinesRef.current[idx];
    const nextPath = [...tl.path, choice];
    const la = makeTimeline(tl.seed ^ 0xa5a5a5a5, nextPath);
    const lb = makeTimeline(tl.seed ^ 0x5a5a5a5a, nextPath);
    timelinesRef.current.splice(idx, 1, la, lb);
    forceUpdate();
  }, [forceUpdate, makeTimeline]);

  const onSplitAll = useCallback(() => {
    const next: Timeline[] = [];
    for (const tl of timelinesRef.current) {
      const la = makeTimeline(tl.seed ^ 0xa5a5a5a5, [...tl.path, 'A']);
      const lb = makeTimeline(tl.seed ^ 0x5a5a5a5a, [...tl.path, 'B']);
      next.push(la, lb);
    }
    timelinesRef.current = next;
    forceUpdate();
  }, [forceUpdate, makeTimeline]);

  const onReset = useCallback(() => {
    timelinesRef.current = [makeTimeline(rootSeed, [])];
    forceUpdate();
  }, [forceUpdate, makeTimeline, rootSeed]);

  const onReroll = useCallback(() => {
    const newSeed = Math.floor(Math.random() * 2 ** 31);
    timelinesRef.current = [makeTimeline(newSeed, [])];
    forceUpdate();
  }, [forceUpdate, makeTimeline]);

  return (
    <StatefulGrid
      getTimelines={() => timelinesRef.current}
      onBranch={onBranch}
      onSplitAll={onSplitAll}
      onReset={onReset}
      onReroll={onReroll}
      setRerender={(fn) => (rerender.current = fn)}
    />
  );
}

function StatefulGrid({ getTimelines, onBranch, onSplitAll, onReset, onReroll, setRerender }: {
  getTimelines: () => Timeline[];
  onBranch: (idx: number, choice: string) => void;
  onSplitAll: () => void;
  onReset: () => void;
  onReroll: () => void;
  setRerender: (fn: (v: number) => void) => void;
}) {
  const [, setVersion] = useStateVersion(setRerender);
  const timelines = getTimelines();

  const cols = Math.ceil(Math.sqrt(timelines.length));
  const rows = Math.ceil(timelines.length / cols);

  return (
    <div className="h-full w-full flex flex-col">
      <div className="p-3 md:p-4 flex items-center gap-2 md:gap-3">
        <button onClick={onSplitAll} className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-sm">Split All</button>
        <button onClick={onReset} className="rounded-lg bg-gray-700 hover:bg-gray-600 px-3 py-2 text-sm">Reset</button>
        <button onClick={onReroll} className="rounded-lg bg-pink-600 hover:bg-pink-500 px-3 py-2 text-sm">New Dilemma</button>
        <span className="ml-auto text-xs text-gray-400">Timelines: {timelines.length} — Grid: {cols}×{rows}</span>
      </div>

      <div className="relative flex-1">
        <AnimatePresence initial={false}>
          <motion.div
            key={`${cols}-${rows}-${timelines.length}`}
            className="absolute inset-0 grid gap-2 md:gap-3 p-2 md:p-3"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            {timelines.map((tl, idx) => (
              <motion.div
                key={tl.id}
                className="relative rounded-xl overflow-hidden border border-indigo-500/30 bg-indigo-500/5"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TimelinePane timeline={tl} onBranch={(c) => onBranch(idx, c)} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function useStateVersion(setRerender: (fn: (v: number) => void) => void): [number, (v: number) => void] {
  const versionRef = useRef(0);
  const [, setTick] = useState(0);
  const setVersion = (v: number) => {
    versionRef.current = v;
    setTick((t) => t + 1);
  };
  useEffect(() => {
    setRerender(setVersion);
  }, [setRerender]);
  return [versionRef.current, setVersion];
}

import { useEffect, useState } from 'react';
