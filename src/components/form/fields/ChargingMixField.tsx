import type { Control, UseFormWatch } from 'react-hook-form';
import { useController } from 'react-hook-form';
import type { FormInputs } from '../../../types';
import { Tooltip } from '../../ui/Tooltip';

interface Props {
  control: Control<FormInputs>;
  watch: UseFormWatch<FormInputs>;
}

type MixKey = 'evLease.chargingMix.homePercent' | 'evLease.chargingMix.workPercent' | 'evLease.chargingMix.publicAcPercent' | 'evLease.chargingMix.fastChargingPercent';

const FIELDS: { name: MixKey; label: string; color: string; tooltip: string }[] = [
  {
    name: 'evLease.chargingMix.homePercent',
    label: 'Zuhause / Wallbox',
    color: 'bg-green-500',
    tooltip: 'Günstigster Ladestrom. Mindestens 50 % empfohlen für niedrige Energiekosten.',
  },
  {
    name: 'evLease.chargingMix.workPercent',
    label: 'Arbeit',
    color: 'bg-blue-500',
    tooltip: 'Oft kostenlos oder günstig. Hängt vom Arbeitgeber ab.',
  },
  {
    name: 'evLease.chargingMix.publicAcPercent',
    label: 'Öffentlich AC',
    color: 'bg-yellow-500',
    tooltip: 'Öffentliche Wechselstromlader, typisch 0,40–0,55 €/kWh.',
  },
  {
    name: 'evLease.chargingMix.fastChargingPercent',
    label: 'Schnellladen DC',
    color: 'bg-red-500',
    tooltip: 'Teuerste Option, typisch 0,55–0,79 €/kWh. Sparsam nutzen.',
  },
];

export function ChargingMixField({ control, watch }: Props) {
  const controllers = FIELDS.map((f) => ({
    ...f,
    controller: useController({ name: f.name, control }),
  }));

  const values = FIELDS.map((f) => Number(watch(f.name)) || 0);
  const total = values.reduce((s, v) => s + v, 0);
  const remaining = 100 - total;

  return (
    <div>
      <label className="label">
        Ladeverteilung
        <Tooltip text="Wie verteilt sich Ihr Laden? Die Summe muss 100 % ergeben. Heimladen ist meist der günstigste Anteil." />
      </label>

      {/* Visual bar */}
      <div className="flex h-4 rounded-full overflow-hidden mb-4 bg-gray-200">
        {controllers.map((f, i) => (
          <div
            key={f.name}
            className={`${f.color} transition-all`}
            style={{ width: `${values[i]}%` }}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {controllers.map((f) => (
          <div key={f.name}>
            <label className="flex items-center gap-2 text-sm text-gray-700 mb-1">
              <span className={`w-3 h-3 rounded-full ${f.color}`} />
              {f.label}
              <Tooltip text={f.tooltip} />
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={100}
                className="input pr-8"
                {...f.controller.field}
                onChange={(e) => f.controller.field.onChange(Number(e.target.value))}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">%</span>
            </div>
            {f.controller.fieldState.error && (
              <p className="text-xs text-red-500 mt-1">{f.controller.fieldState.error.message}</p>
            )}
          </div>
        ))}
      </div>

      <div className={`mt-2 text-sm font-medium ${Math.abs(remaining) > 1 ? 'text-red-500' : 'text-green-600'}`}>
        Summe: {total} %{Math.abs(remaining) > 1 ? ` (${remaining > 0 ? '+' : ''}${remaining} %)` : ' ✓'}
      </div>
    </div>
  );
}
