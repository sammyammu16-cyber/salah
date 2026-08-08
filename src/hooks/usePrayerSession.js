import { useCallback, useMemo, useState } from 'react'

/**
 * Manages progress through a prayer's step list.
 *
 * This hook only tracks *position* in the prayer (current step, rak'ah,
 * completion) and exposes nextStep/previousStep to move through it. It has
 * no idea how advancement is triggered — Space key, a button, or (later) a
 * finger snap all just call nextStep(). Keeping this hook free of input
 * logic means the snap detector can be wired in later without touching the
 * prayer engine itself.
 *
 * @param {{ steps: object[] }} prayer - a prayer data object, e.g. tahajjudHanafiMale
 */
export function usePrayerSession(prayer) {
  const steps = prayer.steps
  const totalSteps = steps.length

  const [stepIndex, setStepIndex] = useState(0)

  const isComplete = stepIndex >= totalSteps
  const currentStep = isComplete ? null : steps[stepIndex]
  const stepNumber = Math.min(stepIndex + 1, totalSteps)

  const nextStep = useCallback(() => {
    setStepIndex((index) => Math.min(index + 1, totalSteps))
  }, [totalSteps])

  const previousStep = useCallback(() => {
    setStepIndex((index) => Math.max(index - 1, 0))
  }, [])

  const reset = useCallback(() => {
    setStepIndex(0)
  }, [])

  const canGoBack = stepIndex > 0

  return useMemo(
    () => ({
      prayer,
      totalSteps,
      stepIndex,
      stepNumber,
      currentStep,
      isComplete,
      canGoBack,
      nextStep,
      previousStep,
      reset,
    }),
    [
      prayer,
      totalSteps,
      stepIndex,
      stepNumber,
      currentStep,
      isComplete,
      canGoBack,
      nextStep,
      previousStep,
      reset,
    ],
  )
}
