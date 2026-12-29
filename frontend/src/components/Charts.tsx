export interface BarChartSeries {
  key: string;
  label: string;
  color: string;
}

export function SimpleGroupedBarChart({
  data,
  labelKey,
  series,
}: {
<<<<<<< HEAD
  data: Array<Record<string, string | number | null | undefined>>;
=======
  data: Array<Record<string, any>>;
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  labelKey: string;
  series: BarChartSeries[];
}) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((row) => series.map((s) => Number(row[s.key] || 0)))
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="flex h-56 items-end justify-around gap-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 pb-3 pt-6">
        {data.map((row) => (
          <div key={String(row[labelKey])} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <div className="flex h-full w-full items-end justify-center gap-1.5">
              {series.map((s) => {
                const val = Number(row[s.key] || 0);
                const pct = Math.max(val > 0 ? 6 : 0, (val / maxVal) * 100);
                return (
                  <div key={s.key} className="group relative flex h-full w-6 flex-col items-center justify-end">
                    <span className="mb-1 text-[10px] font-bold text-slate-600 opacity-80 group-hover:opacity-100">
                      {val > 0 ? (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val) : ''}
                    </span>
                    <div
                      className="w-full rounded-t-md transition-all duration-300 group-hover:opacity-85"
                      style={{ height: `${pct}%`, backgroundColor: s.color }}
                      title={`${row[labelKey]} — ${s.label}: ${val.toLocaleString()}`}
                    />
                  </div>
                );
              })}
            </div>
            <span className="text-xs font-bold text-slate-700">{String(row[labelKey])}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SimpleTrendChart({
  data,
  labelKey,
  series,
}: {
<<<<<<< HEAD
  data: Array<Record<string, string | number | null | undefined>>;
=======
  data: Array<Record<string, any>>;
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  labelKey: string;
  series: BarChartSeries[];
}) {
  if (data.length === 0) {
    return <div className="py-12 text-center text-xs text-slate-400">No trend data available.</div>;
  }

  const width = 520;
  const height = 190;
  const padX = 28;
  const padY = 18;
  const maxVal = Math.max(
    1,
    ...data.flatMap((row) => series.map((s) => Number(row[s.key] || 0)))
  );

  const xPos = (i: number) =>
    data.length === 1
      ? width / 2
      : padX + (i / (data.length - 1)) * (width - padX * 2);
  const yPos = (val: number) => height - padY - (val / maxVal) * (height - padY * 2);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full overflow-visible">
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = height - padY - ratio * (height - padY * 2);
            return (
              <line
                key={ratio}
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
            );
          })}

          {series.map((s) => {
            const pts = data.map((row, i) => `${xPos(i)},${yPos(Number(row[s.key] || 0))}`).join(' ');
            const areaPts = `${xPos(0)},${height - padY} ${pts} ${xPos(data.length - 1)},${height - padY}`;
            return (
              <g key={s.key}>
                <polygon points={areaPts} fill={s.color} fillOpacity={0.12} />
                <polyline fill="none" stroke={s.color} strokeWidth={2.5} points={pts} />
                {data.map((row, i) => {
                  const val = Number(row[s.key] || 0);
                  return (
                    <circle
                      key={i}
                      cx={xPos(i)}
                      cy={yPos(val)}
                      r={4}
                      fill="#fff"
                      stroke={s.color}
                      strokeWidth={2}
                    >
                      <title>{`${row[labelKey]} — ${s.label}: ${val.toLocaleString()}`}</title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
        </svg>

        <div className="mt-1 flex justify-between px-4 text-[11px] font-medium text-slate-500">
          {data.map((row) => (
            <span key={String(row[labelKey])}>{String(row[labelKey]).slice(5)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
