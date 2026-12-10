import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import WorkloadForm from '../components/WorkloadForm';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import useFetch from '../hooks/useFetch';
import useCostComparison from '../hooks/useCostComparison';
import { fetchCompareModels } from '../services/api';
import { useComparison } from '../context/ComparisonContext';
import { useModels } from '../context/ModelContext';
import { MAX_COMPARE_MODELS, MIN_COMPARE_MODELS } from '../config';
import { formatCapability, formatContext, formatCost, formatDate, formatPrice } from '../utils/format';

export default function Compare() {
  const { selectedIds, isFull, addModel, removeModel, clearComparison } = useComparison();
  const { modelOptions } = useModels();
  const [modelToAdd, setModelToAdd] = useState('');

  const canCompare = selectedIds.length >= MIN_COMPARE_MODELS;
  const idsKey = selectedIds.join(',');

  const { data: models, loading, error, reload } = useFetch(
    () => (canCompare ? fetchCompareModels(selectedIds) : Promise.resolve({ data: [] })),
    [idsKey]
  );
  const costs = useCostComparison(selectedIds);

  // Find the cost result of a model by its id
  const costFor = (modelId) => costs.results.find((result) => result.model.id === modelId);

  const availableOptions = modelOptions.filter((option) => !selectedIds.includes(option.id));

  function handleAdd() {
    if (modelToAdd) {
      addModel(modelToAdd);
      setModelToAdd('');
    }
  }

  const rows = [
    { label: 'Provider', render: (model) => model.provider.name },
    { label: 'Context window', render: (model) => formatContext(model.contextWindow) },
    { label: 'Input price / 1M tokens', render: (model) => formatPrice(model.inputPrice) },
    { label: 'Output price / 1M tokens', render: (model) => formatPrice(model.outputPrice) },
    {
      label: 'Cost for your workload',
      render: (model) => {
        const cost = costFor(model._id);
        if (costs.loading && !cost) return '…';
        return cost ? formatCost(cost.period.totalCost) : '–';
      },
      highlight: true,
    },
    {
      label: 'Cost per month',
      render: (model) => {
        const cost = costFor(model._id);
        return cost ? formatCost(cost.monthlyCost) : '–';
      },
    },
    {
      label: 'Capabilities',
      render: (model) => (
        <ul className="flex flex-wrap gap-1.5">
          {model.capabilities.map((capability) => (
            <li key={capability} className="tag">
              {formatCapability(capability)}
            </li>
          ))}
        </ul>
      ),
    },
    { label: 'Description', render: (model) => <span className="font-normal text-muted">{model.description}</span> },
    { label: 'Pricing verified', render: (model) => formatDate(model.lastVerifiedAt) },
  ];

  return (
    <>
      <PageHeader title="Compare models" description={`Pick ${MIN_COMPARE_MODELS} to ${MAX_COMPARE_MODELS} models. The cheapest one for your workload is highlighted.`}>
        {selectedIds.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={clearComparison}>
            Clear all
          </button>
        )}
      </PageHeader>

      <section className="panel mb-6 p-4" aria-label="Add a model">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="add-model" className="label">
              Add a model ({selectedIds.length} of {MAX_COMPARE_MODELS} selected)
            </label>
            <select id="add-model" className="input" value={modelToAdd} onChange={(event) => setModelToAdd(event.target.value)} disabled={isFull}>
              <option value="">{isFull ? 'Comparison is full' : 'Choose a model'}</option>
              {availableOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.provider})
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={!modelToAdd || isFull}>
            <Plus size={16} aria-hidden="true" /> Add
          </button>
        </div>
      </section>

      {!canCompare && (
        <EmptyState
          title={selectedIds.length === 0 ? 'Nothing to compare yet' : 'Add one more model'}
          message={`Select at least ${MIN_COMPARE_MODELS} models above, or use the Compare button on the Explore page.`}
        >
          <Link to="/models" className="btn btn-secondary">
            Explore models
          </Link>
        </EmptyState>
      )}

      {canCompare && error && (
        <ErrorState message={error} onRetry={reload}>
          <button type="button" className="btn btn-secondary" onClick={clearComparison}>
            Clear comparison
          </button>
        </ErrorState>
      )}

      {canCompare && loading && <Skeleton className="h-96 w-full" />}

      {canCompare && !loading && !error && models && models.length > 0 && (
        <>
          <section className="panel mb-6 p-5" aria-label="Workload">
            <h2 className="font-semibold">Your workload</h2>
            <p className="mb-4 mt-1 text-sm text-muted">Costs below use these numbers. They are the same ones used in the cost simulator.</p>
            <WorkloadForm />
          </section>

          {costs.error && <p className="mb-4 text-sm text-red-600">{costs.error}</p>}

          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line align-top">
                  <th scope="col" className="w-44 p-4 font-medium text-muted">
                    <span className="sr-only">Attribute</span>
                  </th>
                  {models.map((model) => {
                    const isCheapest = costFor(model._id) && costFor(model._id).isCheapest;
                    return (
                      <th key={model._id} scope="col" className="min-w-[180px] p-4 font-semibold">
                        <div className="flex items-start justify-between gap-2">
                          <Link to={`/models/${model._id}`} className="hover:text-accent-700">
                            {model.name}
                          </Link>
                          <button type="button" onClick={() => removeModel(model._id)} className="rounded p-1 text-muted hover:bg-canvas hover:text-ink" aria-label={`Remove ${model.name}`}>
                            <X size={16} />
                          </button>
                        </div>
                        {isCheapest && <span className="mt-2 inline-block rounded bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-700">Lowest cost for this workload</span>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0 align-top">
                    <th scope="row" className="p-4 font-medium text-muted">
                      {row.label}
                    </th>
                    {models.map((model) => {
                      const cost = costFor(model._id);
                      const cheapestCell = row.highlight && cost && cost.isCheapest;
                      return (
                        <td key={model._id} className={`p-4 font-medium tabular-nums ${cheapestCell ? 'bg-accent-50 text-accent-700' : ''}`}>
                          {row.render(model)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Costs are estimates based on the stored prices. See the cost simulator for the assumptions.</p>
        </>
      )}
    </>
  );
}
