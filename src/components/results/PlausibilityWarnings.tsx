import type { PlausibilityWarning } from '../../types';

interface Props {
  warnings: PlausibilityWarning[];
}

const severityConfig = {
  error: { bg: 'bg-red-50', border: 'border-red-200', icon: '🔴', text: 'text-red-800', label: 'Fehler' },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', icon: '⚠️', text: 'text-amber-800', label: 'Warnung' },
  info: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'ℹ️', text: 'text-blue-800', label: 'Hinweis' },
};

export function PlausibilityWarnings({ warnings }: Props) {
  if (warnings.length === 0) return null;

  const sorted = [...warnings].sort((a, b) => {
    const order = { error: 0, warning: 1, info: 2 };
    return order[a.severity] - order[b.severity];
  });

  return (
    <div className="space-y-2">
      <h3 className="section-title">Plausibilitätshinweise</h3>
      {sorted.map((w, i) => {
        const cfg = severityConfig[w.severity];
        return (
          <div key={i} className={`flex gap-3 p-3 rounded-lg border ${cfg.bg} ${cfg.border}`}>
            <span className="text-base leading-5">{cfg.icon}</span>
            <div>
              <span className={`text-xs font-semibold uppercase tracking-wider ${cfg.text} mr-2`}>
                {cfg.label}
              </span>
              <span className={`text-sm ${cfg.text}`}>{w.message}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
