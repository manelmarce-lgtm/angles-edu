import { initials } from "@/lib/format";

const TONES = [
  "bg-accent text-[#141414]",
  "bg-ink text-on-brand",
  "bg-brand-soft text-ink",
  "bg-accent-soft text-ink",
  "bg-ink/20 text-ink",
  "bg-line text-ink",
  "bg-ink/10 text-ink",
  "bg-ink/75 text-on-brand",
];

export function Avatar({ name, tone, className = "size-10 text-sm" }: { name: string; tone: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full font-display font-bold ${TONES[tone % TONES.length]} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
