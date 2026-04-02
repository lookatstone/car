import type { FormInputs, PlausibilityWarning } from '../types';

export function runPlausibilityChecks(inputs: FormInputs): PlausibilityWarning[] {
  const warnings: PlausibilityWarning[] = [];
  const cv = inputs.currentVehicle;
  const ev = inputs.evLease;
  const sale = inputs.vehicleSale;

  // Current vehicle
  if (cv.fuelConsumptionPer100km > 0 && cv.fuelConsumptionPer100km < 4) {
    warnings.push({
      field: 'currentVehicle.fuelConsumptionPer100km',
      severity: 'warning',
      message: 'Sehr niedriger Kraftstoffverbrauch – bitte prüfen. Reale Verbräuche liegen meist höher als Normwerte.',
    });
  }
  if (cv.fuelConsumptionPer100km > 14) {
    warnings.push({
      field: 'currentVehicle.fuelConsumptionPer100km',
      severity: 'warning',
      message: 'Sehr hoher Kraftstoffverbrauch – bitte prüfen (z. B. für SUV/Van plausibel).',
    });
  }
  if (cv.maintenanceAnnual < 200 && cv.annualKm > 10000) {
    warnings.push({
      field: 'currentVehicle.maintenanceAnnual',
      severity: 'warning',
      message: 'Sehr niedrige Wartungskosten – typisch sind mindestens 300–600 €/Jahr für Inspektion + Reifen.',
    });
  }
  if (cv.repairBufferMonthly < 20 && cv.currentMarketValue < 15000) {
    warnings.push({
      field: 'currentVehicle.repairBufferMonthly',
      severity: 'info',
      message: 'Bei älteren Fahrzeugen sollte ein Reparaturpuffer von mind. 50 €/Monat eingeplant werden.',
    });
  }
  if (cv.annualKm < 5000) {
    warnings.push({
      field: 'currentVehicle.annualKm',
      severity: 'info',
      message: 'Sehr niedrige Jahresfahrleistung – bei unter 5.000 km/Jahr lohnt sich ein Leasing selten.',
    });
  }

  // EV Lease
  const mixSum = ev.chargingMix.homePercent + ev.chargingMix.workPercent +
    ev.chargingMix.publicAcPercent + ev.chargingMix.fastChargingPercent;
  if (Math.abs(mixSum - 100) > 1) {
    warnings.push({
      field: 'evLease.chargingMix',
      severity: 'error',
      message: `Ladeverteilung ergibt ${mixSum} % – muss genau 100 % ergeben.`,
    });
  }
  if (ev.consumptionPer100km < 12) {
    warnings.push({
      field: 'evLease.consumptionPer100km',
      severity: 'warning',
      message: 'Sehr niedriger E-Verbrauch – reale Werte liegen meist bei 15–22 kWh/100 km.',
    });
  }
  if (ev.consumptionPer100km > 30) {
    warnings.push({
      field: 'evLease.consumptionPer100km',
      severity: 'warning',
      message: 'Sehr hoher E-Verbrauch – bitte prüfen (könnte ein schweres SUV/Transporter sein).',
    });
  }
  if (ev.chargingMix.homePercent < 20 && inputs.evLease.hasWallbox) {
    warnings.push({
      field: 'evLease.chargingMix.homePercent',
      severity: 'info',
      message: 'Wallbox vorhanden, aber geringer Heimladeanteil – Kosten können höher ausfallen als erwartet.',
    });
  }
  if (ev.fastChargingCostPerKwh < 0.40) {
    warnings.push({
      field: 'evLease.fastChargingCostPerKwh',
      severity: 'info',
      message: 'Schnellladestrom unter 0,40 €/kWh – aktuell sind 0,55–0,79 €/kWh an öffentlichen DC-Ladern üblich.',
    });
  }
  if (ev.specialPayment > ev.grossLeaseRate * ev.leaseDurationMonths * 0.5) {
    warnings.push({
      field: 'evLease.specialPayment',
      severity: 'warning',
      message: 'Die Sonderzahlung übersteigt 50 % des Leasinggesamtwerts – Leasingrate erscheint dadurch günstiger als sie ist.',
    });
  }
  if (cv.annualKm > ev.includedKmPerYear * 1.4) {
    warnings.push({
      field: 'evLease.includedKmPerYear',
      severity: 'warning',
      message: 'Ihre Fahrleistung liegt deutlich über dem Leasing-Inklusivkilometer – Mehrkilometerkosten beachten!',
    });
  }

  // Vehicle sale
  if (sale.enabled && sale.expectedSalePrice > cv.currentMarketValue * 1.2) {
    warnings.push({
      field: 'vehicleSale.expectedSalePrice',
      severity: 'warning',
      message: 'Erwarteter Verkaufspreis deutlich über aktuellem Marktwert – realistisch prüfen (z. B. bei mobile.de).',
    });
  }
  if (sale.enabled && sale.expectedSalePrice < cv.currentMarketValue * 0.70) {
    warnings.push({
      field: 'vehicleSale.expectedSalePrice',
      severity: 'info',
      message: 'Verkaufspreis deutlich unter Marktwert – beim Privatkauf sind oft 10–15 % Abschlag realistisch, nicht 30 %.',
    });
  }

  return warnings;
}
