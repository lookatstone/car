import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { ScenarioResult } from '../../types';
import { formatEur } from '../../utils/formatters';

interface Props {
  result: ScenarioResult;
}

export function CostBreakdownChart({ result }: Props) {
  const cv = result.cvBreakdown;
  const ev = result.evBreakdown;

  const data = [
    {
      name: 'Kraftstoff / Energie',
      'Aktuelles Fahrzeug': Math.round(cv.fuel),
      'E-Auto Leasing': Math.round(ev.energy),
    },
    {
      name: 'Versicherung',
      'Aktuelles Fahrzeug': Math.round(cv.insurance),
      'E-Auto Leasing': Math.round(ev.insurance),
    },
    {
      name: 'Steuer',
      'Aktuelles Fahrzeug': Math.round(cv.tax),
      'E-Auto Leasing': 0,
    },
    {
      name: 'Leasing',
      'Aktuelles Fahrzeug': 0,
      'E-Auto Leasing': Math.round(ev.lease + ev.specialAmortized),
    },
    {
      name: 'Wartung',
      'Aktuelles Fahrzeug': Math.round(cv.maintenance),
      'E-Auto Leasing': Math.round(ev.maintenance),
    },
    {
      name: 'Reparatur / Puffer',
      'Aktuelles Fahrzeug': Math.round(cv.repairBuffer),
      'E-Auto Leasing': Math.round(ev.extraKm + ev.wallbox + ev.returnConditionBuffer),
    },
    {
      name: 'THG-Prämie',
      'Aktuelles Fahrzeug': 0,
      'E-Auto Leasing': -Math.round(ev.thgCredit),
    },
  ].filter((d) => d['Aktuelles Fahrzeug'] !== 0 || d['E-Auto Leasing'] !== 0);

  return (
    <div>
      <h3 className="section-title">Monatliche Kostenaufschlüsselung</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10 }}
            angle={-30}
            textAnchor="end"
            interval={0}
          />
          <YAxis tickFormatter={(v) => `${v} €`} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(value) => [formatEur(Number(value)), '']} />
          <Legend verticalAlign="top" />
          <Bar dataKey="Aktuelles Fahrzeug" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="E-Auto Leasing" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
