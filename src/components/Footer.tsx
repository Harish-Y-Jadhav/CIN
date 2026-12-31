export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-slate-500">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 text-[13px]">CIN Checker</p>
          <p>
            Deterministic format validation and segment decoding for Indian CIN and LLPIN identifiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#validator" className="hover:text-slate-900 transition-colors">
            Validator
          </a>
          <a href="#format-guide" className="hover:text-slate-900 transition-colors">
            Format Guide
          </a>
          <a href="#reference-codes" className="hover:text-slate-900 transition-colors">
            Reference Codes
          </a>
          <a href="#limitations" className="hover:text-slate-900 transition-colors">
            Limitations
          </a>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
          <span className="whitespace-nowrap">Runs locally · No data transmitted</span>
        </div>
      </div>
    </footer>
  );
}
