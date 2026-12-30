// One SVG architecture diagram, drawn from a list of rows. Colours come from the theme tokens,
// so it follows light and dark mode. Kept narrow so the text stays readable on a phone.
export type FlowNode = {
  title: string;
  detail?: string[];
  kind?: "step" | "guard" | "person" | "data";
};
export type Flow = { label: string; rows: FlowNode[][] };

const WIDTH = 380;
const GAP = 22;
const ARROW = 26;

// A data store beside a step hangs off it: the flow itself passes only through the step.
const hasStore = (row: FlowNode[]) => row.length === 2 && row[1].kind === "data";

const boxHeight = (node: FlowNode) => 32 + (node.detail?.length ?? 0) * 17;

const boxStyle = {
  step: { fill: "var(--bg)", stroke: "var(--muted)" },
  guard: { fill: "var(--bg)", stroke: "var(--accent)", strokeWidth: 2.5 },
  person: { fill: "var(--accent)", stroke: "var(--accent)" },
  data: { fill: "none", stroke: "var(--muted)", strokeDasharray: "5 4" },
};

export default function FlowDiagram({ flow, id }: { flow: Flow; id: string }) {
  const heights = flow.rows.map((row) => Math.max(...row.map(boxHeight)));
  const tops = heights.map((_, row) => 2 + heights.slice(0, row).reduce((sum, h) => sum + h + ARROW, 0));
  const total = tops[tops.length - 1] + heights[heights.length - 1] + 2;
  const boxWidth = (row: FlowNode[]) => (WIDTH - 4 - GAP * (row.length - 1)) / row.length;
  const centre = (row: FlowNode[], index: number) => 2 + index * (boxWidth(row) + GAP) + boxWidth(row) / 2;

  const arrow = { fill: "none", stroke: "var(--muted)", strokeWidth: 1.5, markerEnd: `url(#${id}-arrow)` };

  return (
    <svg viewBox={`0 0 ${WIDTH} ${total}`} role="img" aria-label={flow.label} className="mx-auto h-auto w-full max-w-[480px]">
      <defs>
        <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)" />
        </marker>
      </defs>
      {flow.rows.map((row, r) => (
        <g key={row[0].title}>
          {row.map((node, i) => {
            const person = node.kind === "person";
            return (
              <g key={node.title}>
                <rect
                  x={centre(row, i) - boxWidth(row) / 2}
                  y={tops[r]}
                  width={boxWidth(row)}
                  height={heights[r]}
                  rx={10}
                  {...boxStyle[node.kind ?? "step"]}
                />
                <text x={centre(row, i)} y={tops[r] + 21} textAnchor="middle" fontSize={15} fontWeight={600} fill={person ? "var(--on-accent)" : "var(--fg)"}>
                  {node.title}
                </text>
                {node.detail?.map((line, l) => (
                  <text key={line} x={centre(row, i)} y={tops[r] + 39 + l * 17} textAnchor="middle" fontSize={13} fill={person ? "var(--on-accent)" : "var(--muted)"}>
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
          {hasStore(row) && (
            <path d={`M ${centre(row, 0) + boxWidth(row) / 2 + 2} ${tops[r] + heights[r] / 2} h ${GAP - 5}`} {...arrow} />
          )}
          {flow.rows[r + 1] &&
            (hasStore(flow.rows[r + 1]) || flow.rows[r + 1].length < row.length ? [0, 1] : flow.rows[r + 1].map((_, i) => i)).map((i) => {
              const next = flow.rows[r + 1];
              if (i > 0 && (hasStore(next) || (hasStore(row) && next.length === 1))) return null;
              // Straight down, except from a step with a store beside it to the far box of a pair.
              const to = next.length > 1 ? centre(next, i) : centre(row, i);
              const from = hasStore(row) ? centre(row, 0) : to;
              const [y1, y2] = [tops[r] + heights[r] + 2, tops[r + 1] - 3];
              return <path key={i} d={`M ${from} ${y1} V ${y1 + 8} H ${to} V ${y2}`} {...arrow} />;
            })}
        </g>
      ))}
    </svg>
  );
}

export function FlowLegend() {
  const items = [
    ["border-2 border-accent bg-bg", "Guard in code"],
    ["bg-accent", "A person decides"],
    ["border border-dashed border-muted", "Where data lives"],
  ];
  return (
    <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-muted">
      {items.map(([swatch, text]) => (
        <li key={text} className="flex items-center gap-2">
          <span aria-hidden="true" className={`inline-block h-3.5 w-5 rounded-[4px] ${swatch}`} />
          {text}
        </li>
      ))}
    </ul>
  );
}
