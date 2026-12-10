import { useEffect, useState } from 'react';
import { compareCosts, getErrorMessage } from '../services/api';
import { useSimulator } from '../context/SimulatorContext';
import { MIN_COMPARE_MODELS } from '../config';
import useDebounce from './useDebounce';
import { hasErrors, validateWorkload, workloadToNumbers } from '../utils/validation';

// Used by both the Compare page and the Simulator page:
// asks the server what the shared workload costs on each of the given models.
export default function useCostComparison(modelIds) {
  const { workload } = useSimulator();
  const debouncedWorkload = useDebounce(workload, 300);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const idsKey = modelIds.join(',');

  useEffect(() => {
    if (modelIds.length < MIN_COMPARE_MODELS || hasErrors(validateWorkload(debouncedWorkload))) {
      setResults([]);
      setError('');
      return undefined;
    }

    let ignore = false;
    setLoading(true);
    setError('');

    compareCosts({ modelIds, ...workloadToNumbers(debouncedWorkload) })
      .then((response) => {
        if (!ignore) setResults(response.data.results);
      })
      .catch((err) => {
        if (!ignore) {
          setResults([]);
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, debouncedWorkload]);

  return { results, loading, error };
}
