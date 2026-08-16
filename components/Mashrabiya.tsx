/**
 * Hand-built mashrabiya lattice geometry: the classic turned-wood screen grid
 * of alternating octagon-and-cross, drawn as thin strokes. Used as section
 * dividers and a background motif.
 */

export function MashrabiyaDivider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-4 ${className ?? ""}`}>
      <span className="h-px flex-1 bg-burnt/20" />
      <svg viewBox="0 0 120 24" className="h-5 w-auto text-brass" fill="none">
        <MashrabiyaCells cols={5} />
      </svg>
      <span className="h-px flex-1 bg-burnt/20" />
    </div>
  );
}

export function MashrabiyaBand({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 24"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
    >
      <MashrabiyaCells cols={20} />
    </svg>
  );
}

function MashrabiyaCells({ cols }: { cols: number }) {
  const cells = [];
  for (let i = 0; i < cols; i++) {
    const x = i * 24;
    cells.push(
      <g key={i} stroke="currentColor" strokeWidth="1">
        {/* octagon */}
        <path
          d={`M${x + 7} 3h10l4 4v10l-4 4h-10l-4-4V7l4-4Z`}
        />
        {/* inner cross */}
        <path d={`M${x + 12} 7v10M${x + 7} 12h10`} strokeWidth="0.8" />
        <circle cx={x + 12} cy={12} r="1.6" strokeWidth="0.8" />
      </g>
    );
  }
  return <>{cells}</>;
}

/** Large faint background motif for section corners. */
export function MashrabiyaMotif({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 192 192"
      className={className}
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => {
          const x = c * 48;
          const y = r * 48;
          return (
            <g key={`${r}-${c}`} strokeWidth="1">
              <path d={`M${x + 14} ${y + 6}h20l8 8v20l-8 8h-20l-8-8V${y + 14}l8-8Z`} />
              <path d={`M${x + 24} ${y + 14}v20M${x + 14} ${y + 24}h20`} strokeWidth="0.7" />
            </g>
          );
        })
      )}
    </svg>
  );
}
