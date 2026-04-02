import { useState } from 'react';
import type { UseFormRegister, Control, UseFormWatch } from 'react-hook-form';
import type { FormInputs } from '../../../types';
import { NumberField } from '../fields/NumberField';
import { TextField } from '../fields/TextField';
import { ToggleField } from '../fields/ToggleField';
import { Tooltip } from '../../ui/Tooltip';

interface Props {
  register: UseFormRegister<FormInputs>;
  control: Control<FormInputs>;
  watch: UseFormWatch<FormInputs>;
}

export function Step1CurrentVehicle({ register, watch }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const hasFinancing = watch('currentVehicle.hasFinancing');
  const includeDepreciation = watch('currentVehicle.includeDepreciation');
  const fuelCost = watch('currentVehicle.fuelCostPerLiter') || 0;
  const consumption = watch('currentVehicle.fuelConsumptionPer100km') || 0;
  const annualKm = watch('currentVehicle.annualKm') || 0;
  const monthlyFuel = (annualKm / 12) * (consumption / 100) * fuelCost;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Aktuelles Fahrzeug</h2>
        <p className="text-gray-500 text-sm">Erfassen Sie alle Kosten Ihres bestehenden Fahrzeugs.</p>
      </div>

      {/* Basics */}
      <div className="card">
        <h3 className="section-title">Allgemein</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField<FormInputs>
            label="Fahrzeugbezeichnung"
            name="currentVehicle.vehicleName"
            register={register}
            placeholder="z. B. VW Golf 2.0 TDI"
            hint="Frei wählbar für Ihre Übersicht"
          />
          <NumberField<FormInputs>
            label="Jahresfahrleistung"
            name="currentVehicle.annualKm"
            register={register}
            unit="km"
            step={500}
            min={1000}
            max={200000}
            tooltip="Realistische Jahresfahrleistung, nicht der Normwert."
            hint="Durchschnitt DE: ca. 13.000–15.000 km/Jahr"
          />
          <NumberField<FormInputs>
            label="Betrachtungszeitraum"
            name="comparisonMonths"
            register={register}
            unit="Monate"
            step={6}
            min={6}
            max={84}
            tooltip="Über wie viele Monate soll der Vergleich laufen? Empfehlung: Leasinglaufzeit verwenden."
          />
          <NumberField<FormInputs>
            label="Aktueller Marktwert"
            name="currentVehicle.currentMarketValue"
            register={register}
            unit="€"
            step={500}
            min={0}
            tooltip="Realistischer Verkaufswert heute – z. B. aus mobile.de oder AutoScout24."
          />
        </div>
      </div>

      {/* Fuel */}
      <div className="card">
        <h3 className="section-title">Kraftstoff</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField<FormInputs>
            label="Kraftstoffpreis"
            name="currentVehicle.fuelCostPerLiter"
            register={register}
            unit="€/L"
            step={0.01}
            min={0.5}
            max={4}
            tooltip="Aktuellen Tankstellenpreis eingeben. Dieselfahrer: Dieselpreis verwenden."
          />
          <NumberField<FormInputs>
            label="Realer Verbrauch"
            name="currentVehicle.fuelConsumptionPer100km"
            register={register}
            unit="L/100 km"
            step={0.1}
            min={1}
            max={25}
            tooltip="Realer Verbrauch aus dem Bordcomputer, nicht der Normwert (WLTP/NEFZ). Reale Werte liegen 15–30 % über Normwerten."
          />
        </div>
        {monthlyFuel > 0 && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
            Geschätzte monatliche Kraftstoffkosten: <strong>{monthlyFuel.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</strong>
          </div>
        )}
      </div>

      {/* Fixed Costs */}
      <div className="card">
        <h3 className="section-title">Fixkosten</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField<FormInputs>
            label="Versicherung (monatlich)"
            name="currentVehicle.insuranceMonthly"
            register={register}
            unit="€/Monat"
            step={5}
            min={0}
            tooltip="Haftpflicht + ggf. Teilkasko/Vollkasko. Jahresbeitrag ÷ 12."
          />
          <NumberField<FormInputs>
            label="Kfz-Steuer (jährlich)"
            name="currentVehicle.taxAnnual"
            register={register}
            unit="€/Jahr"
            step={10}
            min={0}
            tooltip="Kann im Kfz-Brief oder beim Zollamt abgefragt werden."
          />
          <NumberField<FormInputs>
            label="Wartung & Service (jährlich)"
            name="currentVehicle.maintenanceAnnual"
            register={register}
            unit="€/Jahr"
            step={50}
            min={0}
            tooltip="Inspektion, Ölwechsel, TÜV/AU, Reifen. Realistische Schätzung, nicht nur der Inspektionspreis."
            hint="Typisch: 400–800 €/Jahr"
          />
          <NumberField<FormInputs>
            label="Reparaturpuffer (monatlich)"
            name="currentVehicle.repairBufferMonthly"
            register={register}
            unit="€/Monat"
            step={10}
            min={0}
            tooltip="Monatlicher Puffer für unerwartete Reparaturen. Bei älteren Fahrzeugen mind. 50 €/Monat einplanen."
            hint="Empfehlung: 30–100 €/Monat je nach Alter"
          />
        </div>
      </div>

      {/* Financing */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">Finanzierung</h3>
          <ToggleField<FormInputs>
            label="Fahrzeug ist finanziert"
            name="currentVehicle.hasFinancing"
            register={register}
          />
        </div>
        {hasFinancing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField<FormInputs>
              label="Monatliche Rate"
              name="currentVehicle.financeMonthlyRate"
              register={register}
              unit="€/Monat"
              step={10}
              min={0}
              tooltip="Monatliche Kreditrate für das Fahrzeug."
            />
            <NumberField<FormInputs>
              label="Restlaufzeit"
              name="currentVehicle.financeRemainingMonths"
              register={register}
              unit="Monate"
              step={1}
              min={0}
              tooltip="Wie viele Monate läuft der Kredit noch?"
            />
          </div>
        )}
        {!hasFinancing && (
          <p className="text-sm text-gray-500">Das Fahrzeug ist bereits abbezahlt oder bar gekauft.</p>
        )}
      </div>

      {/* Advanced */}
      <div className="card">
        <button
          type="button"
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
          onClick={() => setShowAdvanced((v) => !v)}
        >
          <svg className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Erweiterte Optionen
        </button>
        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="label mb-0">
                  Wertverlust einbeziehen
                  <Tooltip text="Berechnet monatlichen Wertverlust basierend auf aktuellem Marktwert und Abschreibungsrate. Für ein vollständiges TCO (Total Cost of Ownership) empfohlen." />
                </label>
                <p className="field-hint">Buchhalterischer Wertverlust, kein tatsächlicher Geldabfluss</p>
              </div>
              <ToggleField<FormInputs>
                label=""
                name="currentVehicle.includeDepreciation"
                register={register}
              />
            </div>
            {includeDepreciation && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NumberField<FormInputs>
                  label="Jährliche Abschreibungsrate"
                  name="currentVehicle.depreciationRateAnnual"
                  register={register}
                  unit="%/Jahr"
                  step={1}
                  min={1}
                  max={50}
                  tooltip="Typisch 10–20 % pro Jahr je nach Modell und Alter."
                  hint="Pkw-Durchschnitt: ca. 15 % p.a."
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
