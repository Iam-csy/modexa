import { useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';

// Loads data from the API and tracks loading and error state.
// fetchFn must return the API response body; we keep its "data" field.
// The request runs again whenever something in "deps" changes.
export default function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false; // stops old requests from overwriting newer ones

    setLoading(true);
    setError('');

    fetchFn()
      .then((response) => {
        if (!ignore) setData(response.data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadCount]);

  const reload = () => setReloadCount((count) => count + 1);

  return { data, loading, error, reload };
}
