import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { MonthlyDataPoint } from '../../types';
import { formatEur } from '../../utils/formatters';

interface Props {
  data: MonthlyDataPoint[];
  breakEvenMonth: number | null;
}

export function CumulativeCostChart({ data, breakEvenMonth }: Props) {
  const chartData = data.map((d) => ({
    month: `M${d.month}`,
    'Aktuelles Fahrzeug': Math.round(d.cvCumulative),
    'E-Auto Leasing': Math.round(d.evCumulative),
  }));

  return (
    <div>
      <h3 className="section-title">Kumulierte Kosten über Zeit</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="cvGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k €`} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(value) => [formatEur(Number(value)), '']}
            labelFormatter={(label) => `${label}`}
          />
          <Legend />
          {breakEvenMonth && (
            <ReferenceLine
              x={`M${breakEvenMonth}`}
              stroke="#22c55e"
              strokeDasharray="6 3"
              label={{ value: 'Break-even', position: 'insideTopLeft', fontSize: 11, fill: '#16a34a' }}
            />
          )}
          <Area type="monotone" dataKey="Aktuelles Fahrzeug" stroke="#f59e0b" fill="url(#cvGrad)" strokeWidth={2} />
          <Area type="monotone" dataKey="E-Auto Leasing" stroke="#3b82f6" fill="url(#evGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
      {breakEvenMonth ? (
        <p className="text-sm text-center text-green-600 mt-2">
          Break-even in Monat {breakEvenMonth} – ab dann ist das E-Auto kumuliert günstiger.
        </p>
      ) : (
        <p className="text-sm text-center text-gray-500 mt-2">
          Kein Break-even im Betrachtungszeitraum.
        </p>
      )}
    </div>
  );
}
