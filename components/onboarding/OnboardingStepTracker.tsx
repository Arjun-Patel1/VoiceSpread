import React from 'react';

interface OnboardingStepTrackerProps {
  currentStep: 1 | 2 | 3 | 4;
  setCurrentStep: (step: 1 | 2 | 3 | 4) => void;
}

export function OnboardingStepTracker({ currentStep, setCurrentStep }: OnboardingStepTrackerProps) {
  const stepTitles: Record<number, string> = {
    1: 'Company Grounding',
    2: 'Voice & Positioning DNA',
    3: 'Execution Mode & Schedule',
    4: 'Connect & Activate',
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700 uppercase tracking-wider">
          Step {currentStep} of 4: {stepTitles[currentStep] || 'Setup'}
        </span>
        <span className="font-mono text-blue-600 font-bold">{currentStep * 25}% Completed</span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-500 rounded-full"
          style={{ width: `${currentStep * 25}%` }}
        />
      </div>

      {/* Step Pills */}
      <div className="grid grid-cols-4 gap-2 pt-1 text-[11px] font-semibold text-center">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className={`py-1 rounded-md transition cursor-pointer ${
            currentStep === 1
              ? 'text-blue-700 font-bold bg-blue-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          1. Grounding
        </button>
        <button
          type="button"
          onClick={() => setCurrentStep(2)}
          className={`py-1 rounded-md transition cursor-pointer ${
            currentStep === 2
              ? 'text-blue-700 font-bold bg-blue-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          2. Voice DNA
        </button>
        <button
          type="button"
          onClick={() => setCurrentStep(3)}
          className={`py-1 rounded-md transition cursor-pointer ${
            currentStep === 3
              ? 'text-blue-700 font-bold bg-blue-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          3. Schedule
        </button>
        <button
          type="button"
          onClick={() => setCurrentStep(4)}
          className={`py-1 rounded-md transition cursor-pointer ${
            currentStep === 4
              ? 'text-blue-700 font-bold bg-blue-50'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          4. Pairing
        </button>
      </div>
    </div>
  );
}
