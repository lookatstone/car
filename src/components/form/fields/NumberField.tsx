import type { UseFormRegister, FieldErrors, Path, FieldValues } from 'react-hook-form';
import { Tooltip } from '../../ui/Tooltip';

interface Props<T extends FieldValues> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  errors?: FieldErrors<T>;
  hint?: string;
  tooltip?: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
}

export function NumberField<T extends FieldValues>({
  label,
  name,
  register,
  errors,
  hint,
  tooltip,
  unit,
  min = 0,
  max,
  step = 1,
  required = false,
}: Props<T>) {
  const error = name.split('.').reduce((o: unknown, k: string) => {
    if (o && typeof o === 'object') return (o as Record<string, unknown>)[k];
    return undefined;
  }, errors as unknown) as { message?: string } | undefined;

  return (
    <div>
      <label className="label">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
        {tooltip && <Tooltip text={tooltip} />}
      </label>
      <div className="relative">
        <input
          type="number"
          step={step}
          min={min}
          max={max}
          className={`input pr-12 ${error ? 'input-error' : ''}`}
          {...register(name, {
            valueAsNumber: true,
            required: required ? 'Pflichtfeld' : false,
            min: min !== undefined ? { value: min, message: `Mindestens ${min}` } : undefined,
            max: max !== undefined ? { value: max, message: `Höchstens ${max}` } : undefined,
          })}
        />
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">
            {unit}
          </span>
        )}
      </div>
      {error?.message && <p className="text-xs text-red-500 mt-1">{error.message}</p>}
      {hint && !error && <p className="field-hint">{hint}</p>}
    </div>
  );
}
