const COLORS = ["bg-accent", "bg-ink", "bg-object", "bg-accent", "bg-muted"];
const PIECES = 22;

/**
 * Ráfaga de confeti hecha solo con CSS (sin librerías). Sale del centro de su contenedor
 * y se apaga sola. Es decorativa: queda oculta para lectores de pantalla y, con
 * "reducir movimiento" activado, el CSS global la deja sin animar.
 */
export function Confetti() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[7.5rem] z-10 size-0 sm:top-[9.5rem]">
      {Array.from({ length: PIECES }, (_, i) => {
        const angle = (i / PIECES) * Math.PI * 2 + (i % 3) * 0.21;
        const reach = 110 + ((i * 37) % 90);
        const x = Math.cos(angle) * reach;
        const y = Math.sin(angle) * reach - 30;
        const wide = i % 2 === 0;
        return (
          <span
            key={i}
            className={`absolute animate-burst rounded-[2px] ${COLORS[i % COLORS.length]} ${wide ? "h-2 w-3.5" : "size-2.5 rounded-full"}`}
            style={
              {
                "--x": `${x.toFixed(0)}px`,
                "--y": `${y.toFixed(0)}px`,
                "--r": `${(i * 83) % 360}deg`,
                animationDelay: `${(i % 5) * 35}ms`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
