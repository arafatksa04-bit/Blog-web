// Loading UI shown instantly while a post page navigates/loads.
// Without this, tapping a card shows nothing for seconds while the ISR
// page renders, which reads as a dead tap (reported 1 Dec 2026).
export default function Loading() {
  return (
    <div className="min-h-screen py-8" aria-busy="true" aria-label="Loading article">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="mt-6 h-10 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="mt-3 h-10 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="mt-6 h-64 w-full rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="mt-8 space-y-4">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
