import type { UseFormRegister, Path, FieldValues } from 'react-hook-form';

interface Props<T extends FieldValues> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  hint?: string;
  placeholder?: string;
}

export function TextField<T extends FieldValues>({ label, name, register, hint, placeholder }: Props<T>) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="text"
        className="input"
        placeholder={placeholder}
        {...register(name)}
      />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
