import { useState } from 'react';

interface AnatomySegment {
  id: string;
  value: string;
  range: string;
  label: string;
  rule: string;
  meaning: string;
  activeClass: string;
}

const SPECIMEN_SEGMENTS: AnatomySegment[] = [
  {
    id: 'listing',
    value: 'L',
    range: 'Pos 1',
    label: 'Listing',
    rule: '1 letter · L or U',
    meaning: 'L = Listed on a recognized stock exchange; U = Unlisted company.',
    activeClass: 'bg-blue-500/25 border-blue-400 text-blue-100',
  },
  {
    id: 'nic',
    value: '22210',
    range: 'Pos 2–6',
    label: 'NIC',
    rule: '5 digits',
    meaning: 'National Industrial Classification activity code (broad 2-digit division decoded).',
    activeClass: 'bg-slate-600/50 border-slate-300 text-white',
  },
  {
    id: 'state',
    value: 'MH',
    range: 'Pos 7–8',
    label: 'State',
    rule: '2 letters · A–Z',
    meaning: 'Maharashtra ROC jurisdiction (legacy codes OR, TG, UR also supported).',
    activeClass: 'bg-emerald-500/25 border-emerald-400 text-emerald-100',
  },
  {
    id: 'year',
    value: '1995',
    range: 'Pos 9–12',
    label: 'Year',
    rule: '4 digits · 1850–present',
    meaning: 'Four-digit calendar year of company incorporation.',
    activeClass: 'bg-slate-600/50 border-slate-300 text-white',
  },
  {
    id: 'class',
    value: 'PLC',
    range: 'Pos 13–15',
    label: 'Class',
    rule: '3 letters · e.g. PTC, PLC, OPC',
    meaning: 'Public Limited Company classification / legal ownership category.',
    activeClass: 'bg-indigo-500/25 border-indigo-400 text-indigo-100',
  },
  {
    id: 'reg',
    value: '084781',
    range: 'Pos 16–21',
    label: 'Serial',
    rule: '6 digits',
    meaning: 'Sequential registration number issued by the Registrar of Companies.',
    activeClass: 'bg-slate-600/50 border-slate-300 text-white',
  },
];

export function CinAnatomyCard() {
  const [activeId, setActiveId] = useState<string>('listing');
  const active = SPECIMEN_SEGMENTS.find((s) => s.id === activeId) ?? SPECIMEN_SEGMENTS[0];

  return (
    <div
      aria-label="Interactive 21-character CIN anatomy preview"
      className="h-full bg-slate-900 text-slate-100 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5 border border-slate-800 print:hidden"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium text-slate-300">
          CIN Format Blueprint
        </span>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
          21 chars · Select a segment
        </span>
      </div>

      {/* Interactive segmented specimen */}
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2" role="tablist" aria-label="CIN character segments">
        {SPECIMEN_SEGMENTS.map((seg) => {
          const isActive = seg.id === activeId;
          return (
            <button
              key={seg.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(seg.id)}
              onMouseEnter={() => setActiveId(seg.id)}
              className={`rounded-lg border px-1 py-2.5 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 min-w-0 ${
                isActive
                  ? seg.activeClass
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <div className="font-mono text-xs sm:text-[13px] font-semibold tracking-wider truncate tabular-nums">
                {seg.value}
              </div>
              <div className="text-[10px] mt-1 opacity-80 truncate">
                {seg.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active segment detail readout */}
      <div className="pt-4 border-t border-slate-800 space-y-1.5 min-h-[68px]">
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <span className="font-semibold text-white">
            {active.label}{' '}
            <span className="font-mono font-normal text-slate-400">({active.range})</span>
          </span>
          <span className="font-mono text-[11px] text-slate-300 shrink-0">{active.rule}</span>
        </div>
        <p className="text-xs leading-5 text-slate-400">{active.meaning}</p>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 pt-3 border-t border-slate-800/80">
        <span>LLPIN format</span>
        <span className="font-mono text-slate-200 tracking-wider">AAA-1234</span>
        <span className="text-slate-400">8 chars · No metadata</span>
      </div>
    </div>
  );
}
