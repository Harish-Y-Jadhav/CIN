interface HeaderProps {
  onLoadSample: () => void;
}

export function Header({ onLoadSample }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 print:hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#validator"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded"
        >
          CIN Checker
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#validator"
            className="hover:text-slate-900 hover:underline underline-offset-8 decoration-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            Validator
          </a>
          <a
            href="#format-guide"
            className="hover:text-slate-900 hover:underline underline-offset-8 decoration-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            Format Guide
          </a>
          <a
            href="#reference-codes"
            className="hover:text-slate-900 hover:underline underline-offset-8 decoration-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            Reference Codes
          </a>
          <a
            href="#limitations"
            className="hover:text-slate-900 hover:underline underline-offset-8 decoration-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            Limitations
          </a>
        </nav>

        <button
          type="button"
          onClick={onLoadSample}
          className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Try Sample Batch
        </button>
      </div>
    </header>
  );
}
