import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ModelCard from '../components/ModelCard';
import Pagination from '../components/Pagination';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import useDebounce from '../hooks/useDebounce';
import { useModels } from '../context/ModelContext';
import { formatCapability } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'name', label: 'Name' },
  { value: 'inputPrice', label: 'Input price' },
  { value: 'outputPrice', label: 'Output price' },
];

export default function ExploreModels() {
  const { models, pagination, loading, error, filters, providers, capabilities, updateFilters, resetFilters } = useModels();

  // The text box has its own state so typing feels instant.
  // We only update the real filter after the user pauses.
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebounce(searchText, 400);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      updateFilters({ search: debouncedSearch });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function handleReset() {
    setSearchText('');
    resetFilters();
  }

  const hasActiveFilters = filters.search || filters.provider || filters.capability;

  return (
    <>
      <PageHeader title="Explore models" description="Browse AI models with their pricing, context window and capabilities. Each price links to the page it was taken from." />

      <div className="panel mb-6 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <label htmlFor="search" className="label">
            Search
          </label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id="search"
              type="search"
              className="input pl-9"
              placeholder="Model name"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="provider" className="label">
            Provider
          </label>
          <select id="provider" className="input" value={filters.provider} onChange={(event) => updateFilters({ provider: event.target.value })}>
            <option value="">All providers</option>
            {providers.map((provider) => (
              <option key={provider._id} value={provider.slug}>
                {provider.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="capability" className="label">
            Capability
          </label>
          <select id="capability" className="input" value={filters.capability} onChange={(event) => updateFilters({ capability: event.target.value })}>
            <option value="">Any capability</option>
            {capabilities.map((capability) => (
              <option key={capability} value={capability}>
                {formatCapability(capability)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sort" className="label">
            Sort by
          </label>
          <div className="flex gap-2">
            <select id="sort" className="input" value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary px-2.5"
              onClick={() => updateFilters({ order: filters.order === 'asc' ? 'desc' : 'asc' })}
              aria-label={filters.order === 'asc' ? 'Sorted ascending. Switch to descending' : 'Sorted descending. Switch to ascending'}
            >
              {filters.order === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={handleReset} />}

      {loading && !error && (
        <div className="space-y-4" aria-busy="true" aria-label="Loading models">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-44 w-full" />
          ))}
        </div>
      )}

      {!loading && !error && models.length === 0 && (
        <EmptyState title="No models match your filters" message="Try a different search or clear the filters to see everything.">
          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={handleReset}>
              Clear filters
            </button>
          )}
        </EmptyState>
      )}

      {!loading && !error && models.length > 0 && (
        <>
          <p className="mb-3 text-sm text-muted" aria-live="polite">
            {pagination.total} {pagination.total === 1 ? 'model' : 'models'}
          </p>
          <div className="space-y-4">
            {models.map((model) => (
              <ModelCard key={model._id} model={model} />
            ))}
          </div>
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={(page) => updateFilters({ page })} />
        </>
      )}
    </>
  );
}
