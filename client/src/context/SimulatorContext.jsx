import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateCost, getErrorMessage } from '../services/api';
import { SIMULATOR_DEFAULTS } from '../config';
import useDebounce from '../hooks/useDebounce';
import { hasErrors, validateWorkload, workloadToNumbers } from '../utils/validation';

const SimulatorContext = createContext(null);

export function SimulatorProvider({ children }) {
  const [selectedModelId, setSelectedModelId] = useState('');
  const [inputTokens, setInputTokens] = useState(SIMULATOR_DEFAULTS.inputTokens);
  const [outputTokens, setOutputTokens] = useState(SIMULATOR_DEFAULTS.outputTokens);
  const [requestsPerDay, setRequestsPerDay] = useState(SIMULATOR_DEFAULTS.requestsPerDay);
  const [days, setDays] = useState(SIMULATOR_DEFAULTS.days);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // The form values as one object (still strings, exactly what the user typed)
  const workload = useMemo(
    () => ({ inputTokens, outputTokens, requestsPerDay, days }),
    [inputTokens, outputTokens, requestsPerDay, days]
  );

  const workloadErrors = useMemo(() => validateWorkload(workload), [workload]);

  // Wait a moment after typing stops before asking the server
  const debouncedWorkload = useDebounce(workload, 300);

  const setters = { inputTokens: setInputTokens, outputTokens: setOutputTokens, requestsPerDay: setRequestsPerDay, days: setDays };

  function updateField(name, value) {
    setters[name](value);
  }

  // Recalculate whenever the model or the numbers change
  useEffect(() => {
    if (!selectedModelId || hasErrors(validateWorkload(debouncedWorkload))) {
      setResult(null);
      setError('');
      return undefined;
    }

    let ignore = false;
    setLoading(true);
    setError('');

    calculateCost({ modelId: selectedModelId, ...workloadToNumbers(debouncedWorkload) })
      .then((response) => {
        if (!ignore) setResult(response.data);
      })
      .catch((err) => {
        if (!ignore) {
          setResult(null);
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedModelId, debouncedWorkload]);

  const value = useMemo(
    () => ({
      selectedModelId,
      setSelectedModelId,
      workload,
      workloadErrors,
      updateField,
      result,
      loading,
      error,
    }),
    [selectedModelId, workload, workloadErrors, result, loading, error]
  );

  return <SimulatorContext.Provider value={value}>{children}</SimulatorContext.Provider>;
}

export function useSimulator() {
  const context = useContext(SimulatorContext);
  if (!context) {
    throw new Error('useSimulator must be used inside SimulatorProvider');
  }
  return context;
}
