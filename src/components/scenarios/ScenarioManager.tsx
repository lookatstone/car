import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { formatEur } from '../../utils/formatters';

export function ScenarioManager() {
  const { scenarios, deleteScenario, loadScenario, compareIds, toggleCompare, clearCompare } = useAppStore();
  const [open, setOpen] = useState(false);

  if (scenarios.length === 0 && !open) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="btn-ghost text-sm flex items-center gap-2"
        onClick={() => setOpen(true)}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        Szenarien ({scenarios.length})
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold">Gespeicherte Szenarien</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {scenarios.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  Noch keine Szenarien gespeichert. Berechnen Sie ein Szenario und speichern Sie es auf der Ergebnisseite.
                </p>
              )}
              {scenarios.map((sc) => {
                const r = sc.results.realistic;
                const evWins = r.netSaving > 0;
                const isCompared = compareIds.includes(sc.id);

                return (
                  <div key={sc.id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{sc.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(sc.createdAt).toLocaleDateString('de-DE')} · {sc.inputs.currentVehicle.vehicleName} vs. {sc.inputs.evLease.leaseName}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${evWins ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                            {evWins ? `E-Auto spart ${formatEur(r.netSaving)}` : `Altfahrzeug spart ${formatEur(Math.abs(r.netSaving))}`}
                          </span>
                          <span className="text-xs text-gray-500">{sc.inputs.comparisonMonths} Monate</span>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => { toggleCompare(sc.id); }}
                          className={`text-xs px-2 py-1 rounded-lg border transition-colors ${isCompared ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-gray-300 text-gray-600 hover:border-blue-300'}`}
                        >
                          {isCompared ? '✓ Vergleich' : 'Vergleichen'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { loadScenario(sc.id); setOpen(false); }}
                          className="text-xs px-2 py-1 rounded-lg border border-gray-300 text-gray-600 hover:border-blue-300"
                        >
                          Laden
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteScenario(sc.id)}
                          className="text-xs px-2 py-1 rounded-lg border border-gray-300 text-red-500 hover:border-red-300 hover:bg-red-50"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {compareIds.length >= 2 && (
              <div className="p-6 border-t">
                <p className="text-sm text-gray-600 mb-2">{compareIds.length} Szenarien zum Vergleich ausgewählt</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setOpen(false); }} className="btn-primary text-sm">
                    Vergleich anzeigen
                  </button>
                  <button type="button" onClick={clearCompare} className="btn-secondary text-sm">
                    Auswahl löschen
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
