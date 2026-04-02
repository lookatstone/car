interface Step {
  label: string;
  icon: string;
}

const STEPS: Step[] = [
  { label: 'Aktuelles Fahrzeug', icon: '🚗' },
  { label: 'E-Auto Leasing', icon: '⚡' },
  { label: 'Fahrzeugverkauf', icon: '💰' },
  { label: 'Ergebnisse', icon: '📊' },
];

interface Props {
  currentStep: number;
  onStepClick?: (step: number) => void;
  completedSteps: number[];
}

export function StepIndicator({ currentStep, onStepClick, completedSteps }: Props) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        {STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = completedSteps.includes(index);
          const isClickable = isCompleted && onStepClick;

          return (
            <div key={index} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => isClickable && onStepClick(index)}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all
                    ${isActive ? 'bg-blue-600 text-white ring-4 ring-blue-100' : ''}
                    ${isCompleted && !isActive ? 'bg-green-500 text-white cursor-pointer hover:bg-green-600' : ''}
                    ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-400' : ''}
                  `}
                >
                  {isCompleted && !isActive ? '✓' : step.icon}
                </button>
                <span className={`mt-1.5 text-xs font-medium hidden sm:block ${isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 -mt-4 sm:-mt-5 ${isCompleted ? 'bg-green-400' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
