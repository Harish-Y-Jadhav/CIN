import { CodeReferenceLookup } from './CodeReferenceLookup';

export function FormatGuide() {
  const cinParts = [
    { position: '1', length: '1 letter', name: 'Listing Status', example: 'L or U', detail: 'L for Listed company, U for Unlisted company.' },
    { position: '2–6', length: '5 digits', name: 'NIC Industry Code', example: '62011', detail: 'Primary economic activity code based on the National Industrial Classification.' },
    { position: '7–8', length: '2 letters', name: 'State / ROC Code', example: 'MH, KA, DL', detail: 'Registrar of Companies jurisdiction (supports legacy OR, TG, UR codes).' },
    { position: '9–12', length: '4 digits', name: 'Incorporation Year', example: '2021', detail: 'Four-digit calendar year of incorporation (accepted range: 1850–present).' },
    { position: '13–15', length: '3 letters', name: 'Company Class', example: 'PTC, PLC, OPC', detail: 'Ownership or legal category (e.g., Private, Public, Section 8, GOI, SGC).' },
    { position: '16–21', length: '6 digits', name: 'Registration Number', example: '148290', detail: 'Sequential serial number assigned by the respective ROC office.' },
  ];

  return (
    <div className="space-y-12">
      <section id="format-guide" className="scroll-mt-24">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Identifier Format Reference
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-6">
            A Corporate Identity Number (CIN) encodes six structured fields across 21 characters.
            An LLPIN uses a strict sequential format (<span className="font-mono text-slate-800">AAA-1234</span>) with no embedded metadata.
          </p>
        </div>

        <div className="mt-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-3 pl-5 pr-3">Positions</th>
                  <th scope="col" className="py-3 px-3">Type</th>
                  <th scope="col" className="py-3 px-3">Segment</th>
                  <th scope="col" className="py-3 px-3">Example</th>
                  <th scope="col" className="py-3 pl-3 pr-5">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-[13px]">
                {cinParts.map((part) => (
                  <tr key={part.position}>
                    <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {part.position}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{part.length}</td>
                    <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">{part.name}</td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-800 whitespace-nowrap">{part.example}</td>
                    <td className="py-3 pl-3 pr-5 text-slate-600">{part.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="reference-codes" className="scroll-mt-24">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Code Reference Directory
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-6">
            Search the exact state/ROC jurisdiction codes, company classifications, and NIC divisions used by the validator.
          </p>
        </div>
        <CodeReferenceLookup />
      </section>

      <section id="limitations" className="scroll-mt-24 pt-2">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Scope & Limitations
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900">Format validity is not MCA verification</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-6">
              A structurally valid CIN or LLPIN does not confirm the entity exists, is active, or has not been struck off. Always verify live status on the official MCA portal.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900">NIC classification revisions</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-6">
              CIN industry codes stay anchored to the NIC version used at incorporation (NIC-2004 or NIC-2008). Divisions are decoded broadly with warnings when codes are unrecognized.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900">LLPIN &amp; FLLPIN format overlap</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-6">
              Both domestic LLPINs and Foreign LLPINs share the 8-character <span className="font-mono text-slate-800">AAA-1234</span> pattern. No state, year, or classification data is inferred for LLP entries.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
