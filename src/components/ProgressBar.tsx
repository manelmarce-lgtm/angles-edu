import { useEffect, useState } from "react";

export function ProgressBar({ value, barClass = "bg-brand", label }: { value: number; barClass?: string; label: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10"
    >
      <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClass}`} style={{ width: `${shown}%` }} />
    </div>
  );
}
