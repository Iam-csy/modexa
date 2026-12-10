import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchModels, fetchCapabilities, fetchProviders, getErrorMessage } from '../services/api';
import { PAGE_SIZE } from '../config';

const ModelContext = createContext(null);

const DEFAULT_FILTERS = {
  search: '',
  provider: '',
  capability: '',
  sort: 'name',
  order: 'asc',
  page: 1,
};

export function ModelProvider({ children }) {
  // The current page of models shown on the Explore page
  const [models, setModels] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Data for dropdowns (loaded once)
  const [providers, setProviders] = useState([]);
  const [capabilities, setCapabilities] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [providerResponse, capabilityResponse, allModelsResponse] = await Promise.all([
          fetchProviders(),
          fetchCapabilities(),
          fetchModels({ limit: 100, sort: 'name' }),
        ]);
        setProviders(providerResponse.data);
        setCapabilities(capabilityResponse.data);
        setModelOptions(
          allModelsResponse.data.map((model) => ({
            id: model._id,
            name: model.name,
            provider: model.provider ? model.provider.name : '',
          }))
        );
      } catch (err) {
        // The Explore page will show its own error if the API is down
        console.error('Could not load filter options:', getErrorMessage(err));
      }
    }
    loadOptions();
  }, []);

  // Fetch models again whenever a filter changes
  useEffect(() => {
    let ignore = false;

    async function loadModels() {
      setLoading(true);
      setError('');
      try {
        const params = { ...filters, limit: PAGE_SIZE };
        // Don't send empty filters to the API
        Object.keys(params).forEach((key) => {
          if (params[key] === '') delete params[key];
        });

        const response = await fetchModels(params);
        if (!ignore) {
          setModels(response.data);
          setPagination(response.pagination);
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadModels();
    return () => {
      ignore = true;
    };
  }, [filters]);

  // Changing any filter sends the user back to page 1,
  // unless the change itself includes a page number.
  function updateFilters(changes) {
    setFilters((previous) => ({ ...previous, page: 1, ...changes }));
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  const value = useMemo(
    () => ({
      models,
      pagination,
      loading,
      error,
      filters,
      providers,
      capabilities,
      modelOptions,
      updateFilters,
      resetFilters,
    }),
    [models, pagination, loading, error, filters, providers, capabilities, modelOptions]
  );

  return <ModelContext.Provider value={value}>{children}</ModelContext.Provider>;
}

export function useModels() {
  const context = useContext(ModelContext);
  if (!context) {
    throw new Error('useModels must be used inside ModelProvider');
  }
  return context;
}
