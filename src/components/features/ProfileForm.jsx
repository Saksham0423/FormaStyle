/**
 * ProfileForm — Multi-step body profile onboarding form
 * 
 * WHY multi-step: Breaking a long form into steps reduces cognitive load
 * and improves completion rates. Each step focuses on one data category.
 * 
 * Steps:
 * 1. Body Shape — Select from predefined shapes
 * 2. Measurements — Numeric inputs for key measurements
 * 3. Skin Undertone — Select warm/cool/neutral
 * 4. Lifestyle — Select lifestyle/style preference
 * 
 * Uses controlled components, per-step validation, and auto-save via useProfileSync.
 */
import { useState, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Ruler,
  Palette,
  Sparkles,
  User,
} from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import {
  BODY_SHAPES,
  SKIN_UNDERTONES,
  LIFESTYLE_OPTIONS,
  ONBOARDING_STEPS,
} from '../../utils/constants';
import { validateOnboardingStep } from '../../utils/validation';
import useProfileSync from '../../hooks/useProfileSync';

const stepIcons = [User, Ruler, Palette, Sparkles];

export default function ProfileForm({ onComplete }) {
  const { profile, updateProfile, saveNow, loading } = useProfileSync();
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState({});

  // WHY useCallback: Prevents re-creation of handler on every render.
  // This is passed as onChange to Input components — stable reference
  // means Input won't re-render unless its own props change.
  const handleFieldChange = useCallback(
    (field, value) => {
      updateProfile({ [field]: value });
      // Clear error for this field when user starts typing
      setErrors((prev) => {
        if (prev[field]) {
          const next = { ...prev };
          delete next[field];
          return next;
        }
        return prev;
      });
    },
    [updateProfile]
  );

  // Validate current step and advance instantly
  const handleNext = useCallback(() => {
    const stepId = ONBOARDING_STEPS[currentStep].id;
    const stepErrors = validateOnboardingStep(stepId, profile);

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});

    // Fire & forget the save to prevent any network lag from blocking the UI
    saveNow().catch(err => console.error('Step save failed (background):', err));

    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Final step — complete onboarding
      onComplete?.();
    }
  }, [currentStep, profile, saveNow, onComplete]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setErrors({});
    }
  }, [currentStep]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-8">
        {ONBOARDING_STEPS.map((step, index) => {
          const StepIcon = stepIcons[index];
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center
                    transition-all duration-300
                    ${isCompleted
                      ? 'bg-primary-600 text-white'
                      : isActive
                        ? 'bg-primary-600/20 text-primary-400 border-2 border-primary-500'
                        : 'bg-surface-800 text-surface-500 border border-surface-700'
                    }
                  `}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <StepIcon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={`text-xs mt-2 hidden sm:block ${
                    isActive ? 'text-primary-400 font-medium' : 'text-surface-500'
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {/* Connector line */}
              {index < ONBOARDING_STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mt-[-1rem] hidden sm:block ${
                    isCompleted ? 'bg-primary-600' : 'bg-surface-700'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <Card className="animate-fade-in">
        <h2 className="text-xl font-semibold text-surface-100 mb-1">
          {ONBOARDING_STEPS[currentStep].title}
        </h2>
        <p className="text-sm text-surface-400 mb-6">
          {ONBOARDING_STEPS[currentStep].description}
        </p>

        {/* Step 1: Body Shape */}
        {currentStep === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BODY_SHAPES.map((shape) => (
              <button
                key={shape.value}
                type="button"
                onClick={() => handleFieldChange('bodyShape', shape.value)}
                className={`
                  p-4 rounded-xl text-left transition-all duration-200
                  border ${
                    profile.bodyShape === shape.value
                      ? 'border-primary-500 bg-primary-600/10 shadow-glow'
                      : 'border-surface-700 bg-surface-800/50 hover:border-surface-500'
                  }
                `}
              >
                <p className="font-medium text-surface-100">{shape.label}</p>
                <p className="text-xs text-surface-400 mt-1">{shape.description}</p>
              </button>
            ))}
            {errors.bodyShape && (
              <p className="text-xs text-red-400 col-span-full" role="alert">
                • {errors.bodyShape}
              </p>
            )}
          </div>
        )}

        {/* Step 2: Measurements */}
        {currentStep === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Height (cm)"
              type="number"
              value={profile.height}
              onChange={(e) => handleFieldChange('height', e.target.value)}
              error={errors.height}
              placeholder="e.g. 170"
            />
            <Input
              label="Shoulder Width (cm)"
              type="number"
              value={profile.shoulderWidth}
              onChange={(e) => handleFieldChange('shoulderWidth', e.target.value)}
              error={errors.shoulderWidth}
              placeholder="e.g. 42"
            />
            <Input
              label="Bust/Chest (cm)"
              type="number"
              value={profile.bustChest}
              onChange={(e) => handleFieldChange('bustChest', e.target.value)}
              error={errors.bustChest}
              placeholder="e.g. 90"
            />
            <Input
              label="Waist (cm)"
              type="number"
              value={profile.waist}
              onChange={(e) => handleFieldChange('waist', e.target.value)}
              error={errors.waist}
              placeholder="e.g. 75"
            />
            <Input
              label="Hips (cm)"
              type="number"
              value={profile.hips}
              onChange={(e) => handleFieldChange('hips', e.target.value)}
              error={errors.hips}
              placeholder="e.g. 95"
              className="sm:col-span-2"
            />
          </div>
        )}

        {/* Step 3: Skin Undertone */}
        {currentStep === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SKIN_UNDERTONES.map((tone) => (
              <button
                key={tone.value}
                type="button"
                onClick={() => handleFieldChange('skinUndertone', tone.value)}
                className={`
                  p-5 rounded-xl text-center transition-all duration-200
                  border ${
                    profile.skinUndertone === tone.value
                      ? 'border-primary-500 bg-primary-600/10 shadow-glow'
                      : 'border-surface-700 bg-surface-800/50 hover:border-surface-500'
                  }
                `}
              >
                <p className="font-medium text-surface-100">{tone.label}</p>
                <p className="text-xs text-surface-400 mt-1">{tone.description}</p>
              </button>
            ))}
            {errors.skinUndertone && (
              <p className="text-xs text-red-400 col-span-full" role="alert">
                • {errors.skinUndertone}
              </p>
            )}
          </div>
        )}

        {/* Step 4: Lifestyle */}
        {currentStep === 3 && (
          <div className="grid grid-cols-2 gap-3">
            {LIFESTYLE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleFieldChange('lifestyle', option.value)}
                className={`
                  p-5 rounded-xl text-center transition-all duration-200
                  border ${
                    profile.lifestyle === option.value
                      ? 'border-primary-500 bg-primary-600/10 shadow-glow'
                      : 'border-surface-700 bg-surface-800/50 hover:border-surface-500'
                  }
                `}
              >
                <p className="font-medium text-surface-100">{option.label}</p>
              </button>
            ))}
            {errors.lifestyle && (
              <p className="text-xs text-red-400 col-span-full" role="alert">
                • {errors.lifestyle}
              </p>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-surface-700/50">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={currentStep === 0}
            icon={ChevronLeft}
          >
            Back
          </Button>

          <span className="text-xs text-surface-500">
            Step {currentStep + 1} of {ONBOARDING_STEPS.length}
          </span>

          <Button
            variant="primary"
            onClick={handleNext}
            icon={currentStep === ONBOARDING_STEPS.length - 1 ? Check : ChevronRight}
            iconPosition="right"
          >
            {currentStep === ONBOARDING_STEPS.length - 1 ? 'Complete' : 'Next'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
