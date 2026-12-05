export function ProgressRing({ value }: { value: number }) {
  return (
    <div className="relative h-32 w-32 shrink-0" role="progressbar" aria-label="Overall progress" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
        <circle cx="21" cy="21" r="15.915" fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="4" />
        {value > 0 && <circle cx="21" cy="21" r="15.915" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${value} ${100 - value}`} className="transition-all duration-700" />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold">{value}%</span>
        <span className="text-[11px] text-indigo-100">complete</span>
      </div>
    </div>
  );
}
