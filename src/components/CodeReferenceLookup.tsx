import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { COMPANY_TYPES } from '../data/companyTypes';
import { NIC_DIVISIONS, NIC_VINTAGE_NOTE } from '../data/industryCodes';
import { STATE_CODES } from '../data/stateCodes';

type ReferenceTab = 'states' | 'classes' | 'nic';

const STATE_LIST = Object.values(STATE_CODES).sort((a, b) => a.code.localeCompare(b.code));
const CLASS_LIST = Object.values(COMPANY_TYPES).sort((a, b) => a.code.localeCompare(b.code));
const NIC_LIST = Object.values(NIC_DIVISIONS).sort((a, b) => a.division.localeCompare(b.division));

export function CodeReferenceLookup() {
  const [activeTab, setActiveTab] = useState<ReferenceTab>('states');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredStates = useMemo(() => {
    if (!normalizedQuery) return STATE_LIST;
    return STATE_LIST.filter(
      (entry) =>
        entry.code.toLowerCase().includes(normalizedQuery) ||
        entry.name.toLowerCase().includes(normalizedQuery) ||
        (entry.canonicalCode ?? '').toLowerCase().includes(normalizedQuery) ||
        (entry.note ?? '').toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredClasses = useMemo(() => {
    if (!normalizedQuery) return CLASS_LIST;
    return CLASS_LIST.filter(
      (entry) =>
        entry.code.toLowerCase().includes(normalizedQuery) ||
        entry.label.toLowerCase().includes(normalizedQuery) ||
        entry.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredNic = useMemo(() => {
    if (!normalizedQuery) return NIC_LIST;
    return NIC_LIST.filter(
      (entry) =>
        entry.division.toLowerCase().includes(normalizedQuery) ||
        entry.section.toLowerCase().includes(normalizedQuery) ||
        entry.title.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const tabs: { id: ReferenceTab; label: string; count: number }[] = [
    { id: 'states', label: 'State / ROC Codes', count: STATE_LIST.length },
    { id: 'classes', label: 'Company Classes', count: CLASS_LIST.length },
    { id: 'nic', label: 'NIC Divisions', count: NIC_LIST.length },
  ];

  const handleTabChange = (tab: ReferenceTab) => {
    setActiveTab(tab);
    setQuery('');
  };

  return (
    <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3.5 sm:px-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Reference code tables"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 font-mono tabular-nums ${isActive ? 'text-slate-500' : 'text-slate-400'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeTab === 'states'
                ? 'Search code or state (e.g., MH, Odisha)…'
                : activeTab === 'classes'
                  ? 'Search class (e.g., OPC, Section 8)…'
                  : 'Search division or activity (e.g., 62, IT)…'
            }
            aria-label="Filter reference table"
            className="w-full pl-8 pr-8 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear reference search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[340px] overflow-y-auto overflow-x-auto">
        {activeTab === 'states' && (
          <table className="w-full text-left border-collapse min-w-[520px]">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th scope="col" className="py-2.5 pl-5 pr-3 w-24">Code</th>
                <th scope="col" className="py-2.5 px-3">State / Union Territory</th>
                <th scope="col" className="py-2.5 pl-3 pr-5">Status / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[13px]">
              {filteredStates.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-500">
                    No matching state or ROC codes found.
                  </td>
                </tr>
              ) : (
                filteredStates.map((entry) => (
                  <tr key={entry.code} className="hover:bg-slate-50/60">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-900">
                      {entry.code}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800">{entry.name}</td>
                    <td className="py-2.5 pl-3 pr-5 text-xs text-slate-500">
                      {entry.isLegacy && entry.canonicalCode
                        ? `Legacy abbreviation (updated: ${entry.canonicalCode})`
                        : 'Active standard code'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'classes' && (
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th scope="col" className="py-2.5 pl-5 pr-3 w-24">Code</th>
                <th scope="col" className="py-2.5 px-3">Classification</th>
                <th scope="col" className="py-2.5 pl-3 pr-5">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[13px]">
              {filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-500">
                    No matching company classifications found.
                  </td>
                </tr>
              ) : (
                filteredClasses.map((entry) => (
                  <tr key={entry.code} className="hover:bg-slate-50/60">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-900">
                      {entry.code}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {entry.label}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-xs text-slate-600">
                      {entry.description}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'nic' && (
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th scope="col" className="py-2.5 pl-5 pr-3 w-24">Division</th>
                <th scope="col" className="py-2.5 px-3 w-20">Section</th>
                <th scope="col" className="py-2.5 pl-3 pr-5">Broad Economic Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[13px]">
              {filteredNic.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-500">
                    No matching NIC divisions found.
                  </td>
                </tr>
              ) : (
                filteredNic.map((entry) => (
                  <tr key={entry.division} className="hover:bg-slate-50/60">
                    <td className="py-2.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {entry.division}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600">
                      {entry.section}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-slate-700">{entry.title}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {activeTab === 'nic' && (
        <div className="px-5 py-2.5 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500">
          {NIC_VINTAGE_NOTE} Includes legacy NIC-2004 divisions 34, 40, and 67.
        </div>
      )}
    </div>
  );
}
