import type { ErGraph } from "@/lib/sql/schema-graph";

export function ErDiagram({ graph }: { graph: ErGraph }) {
  if (!graph.tables.length) {
    return (
      <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
        ER diyagramı için tablo yok.
      </p>
    );
  }

  const cols = Math.min(3, graph.tables.length);
  const cardW = 200;
  const cardH = 160;
  const gapX = 48;
  const gapY = 36;
  const width = cols * cardW + (cols - 1) * gapX + 40;
  const rows = Math.ceil(graph.tables.length / cols);
  const height = rows * cardH + (rows - 1) * gapY + 40;

  const positions = new Map<string, { x: number; y: number }>();
  graph.tables.forEach((t, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    positions.set(t.name, {
      x: 20 + col * (cardW + gapX),
      y: 20 + row * (cardH + gapY),
    });
  });

  return (
    <div
      className="overflow-x-auto rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-3"
      data-testid="er-diagram"
    >
      <svg
        role="img"
        aria-label="Varlık-ilişki diyagramı"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="max-w-full"
      >
        {graph.edges.map((e, i) => {
          const from = positions.get(e.fromTable);
          const to = positions.get(e.toTable);
          if (!from || !to) return null;
          const x1 = from.x + cardW / 2;
          const y1 = from.y + 40;
          const x2 = to.x + cardW / 2;
          const y2 = to.y + 40;
          return (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--md-sys-color-primary)"
                strokeWidth={2}
                markerEnd="url(#arrow)"
              />
              <title>{`${e.fromTable}.${e.fromColumn} → ${e.toTable}.${e.toColumn}`}</title>
            </g>
          );
        })}
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--md-sys-color-primary)" />
          </marker>
        </defs>
        {graph.tables.map((t) => {
          const p = positions.get(t.name)!;
          return (
            <g key={t.name} transform={`translate(${p.x},${p.y})`}>
              <rect
                width={cardW}
                height={cardH}
                rx={8}
                fill="var(--md-sys-color-surface)"
                stroke="var(--md-sys-color-outline)"
              />
              <rect
                width={cardW}
                height={28}
                rx={8}
                fill="var(--md-sys-color-primary)"
                opacity={0.85}
              />
              <text x={10} y={19} fill="#04140c" fontSize={13} fontWeight={700}>
                {t.name}
              </text>
              {t.columns.slice(0, 6).map((c, idx) => (
                <text
                  key={c.name}
                  x={10}
                  y={48 + idx * 18}
                  fill="var(--md-sys-color-on-surface)"
                  fontSize={11}
                  fontFamily="ui-monospace, monospace"
                >
                  {c.pk ? "🔑 " : c.fk ? "🔗 " : "• "}
                  {c.name}: {c.type}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      {graph.edges.length ? (
        <ul className="mt-3 space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          {graph.edges.map((e, i) => (
            <li key={i}>
              {e.fromTable}.{e.fromColumn} → {e.toTable}.{e.toColumn}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
