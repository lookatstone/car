import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { FormInputs } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { calculate } from '../../calc';
import { DEFAULTS } from '../../utils/constants';
import { StepIndicator } from '../layout/StepIndicator';
import { Step1CurrentVehicle } from './steps/Step1CurrentVehicle';
import { Step2EvLease } from './steps/Step2EvLease';
import { Step3VehicleSale } from './steps/Step3VehicleSale';
import { Step4Results } from './steps/Step4Results';
import { ScenarioManager } from '../scenarios/ScenarioManager';

export function FormWizard() {
  const { currentStep, setStep, inputs, setInputs, results, setResults } = useAppStore();

  const { register, control, watch, handleSubmit, getValues, reset } = useForm<FormInputs>({
    defaultValues: inputs || DEFAULTS,
    mode: 'onBlur',
  });

  // Keep store in sync when user navigates
  const syncStore = () => {
    const values = getValues();
    setInputs(values);
  };

  const goNext = () => {
    syncStore();
    if (currentStep < 3) setStep(currentStep + 1);
  };

  const goBack = () => {
    syncStore();
    if (currentStep > 0) setStep(currentStep - 1);
  };

  const goToStep = (step: number) => {
    syncStore();
    setStep(step);
  };

  const onCalculate = handleSubmit((data) => {
    setInputs(data);
    const r = calculate(data);
    setResults(r);
    setStep(3);
    setTimeout(() => {
      document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  });

  // Reset form if store inputs change externally (e.g. loading a scenario)
  useEffect(() => {
    if (inputs) reset(inputs);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const completedSteps = results ? [0, 1, 2, 3] : currentStep > 0 ? Array.from({ length: currentStep }, (_, i) => i) : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚡</span>
              <div>
                <h1 className="text-lg font-bold text-gray-900">EV Vergleichsrechner</h1>
                <p className="text-xs text-gray-500">Aktuelles Fahrzeug vs. E-Auto Leasing</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ScenarioManager />
              {results && (
                <button
                  type="button"
                  onClick={() => { reset(DEFAULTS); setResults(null); setStep(0); }}
                  className="btn-ghost text-sm"
                >
                  Neu starten
                </button>
              )}
            </div>
          </div>
          <StepIndicator
            currentStep={currentStep}
            onStepClick={goToStep}
            completedSteps={completedSteps}
          />
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {currentStep === 0 && (
          <>
            {/* Welcome banner on first visit */}
            {!results && (
              <div className="card bg-gradient-to-br from-blue-600 to-blue-800 text-white mb-6">
                <h2 className="text-xl font-bold mb-2">Lohnt sich ein E-Auto für Sie?</h2>
                <p className="text-blue-100 text-sm leading-relaxed">
                  Dieser Rechner hilft Ihnen, die <strong>echten Gesamtkosten</strong> zu vergleichen – nicht nur die monatliche Leasingrate.
                  Wir berücksichtigen Kraftstoff, Versicherung, Wartung, Reparaturrisiken, Ladekosten und mehr.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  {[
                    { icon: '📊', label: '3 Szenarien', desc: 'Optimistisch bis Pessimistisch' },
                    { icon: '🔍', label: 'Break-even', desc: 'Ab wann lohnt es sich' },
                    { icon: '⚙️', label: 'Sensitivität', desc: 'Welche Annahmen zählen' },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/10 rounded-lg p-2">
                      <div className="text-xl mb-1">{item.icon}</div>
                      <p className="text-xs font-medium">{item.label}</p>
                      <p className="text-xs text-blue-200">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <Step1CurrentVehicle register={register} control={control} watch={watch} />
          </>
        )}

        {currentStep === 1 && (
          <Step2EvLease register={register} control={control} watch={watch} />
        )}

        {currentStep === 2 && (
          <Step3VehicleSale register={register} watch={watch} />
        )}

        {currentStep === 3 && results && (
          <Step4Results results={results} inputs={inputs} />
        )}

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            {currentStep > 0 && (
              <button type="button" onClick={goBack} className="btn-secondary">
                ← Zurück
              </button>
            )}
          </div>

          <div className="flex gap-3">
            {currentStep < 2 && (
              <button type="button" onClick={goNext} className="btn-primary">
                Weiter →
              </button>
            )}
            {currentStep === 2 && (
              <button type="button" onClick={onCalculate} className="btn-primary">
                📊 Jetzt berechnen
              </button>
            )}
            {currentStep === 3 && (
              <button type="button" onClick={onCalculate} className="btn-secondary">
                🔄 Neu berechnen
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
