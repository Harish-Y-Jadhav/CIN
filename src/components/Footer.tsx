export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
        <p>
          CIN Checker — Deterministic format validation and decoding for Indian CIN and LLPIN identifiers.
        </p>
        <p className="whitespace-nowrap">
          Runs locally in your browser · No data transmitted
        </p>
      </div>
    </footer>
  );
}
