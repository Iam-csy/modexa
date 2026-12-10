import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import WorkloadForm from '../components/WorkloadForm';
import ErrorState from '../components/ErrorState';
import useCostComparison from '../hooks/useCostComparison';
import { useModels } from '../context/ModelContext';
import { useSimulator } from '../context/SimulatorContext';
import { useComparison } from '../context/ComparisonContext';
import { MAX_COMPARE_MODELS } from '../config';
import { formatCost, formatNumber } from '../utils/format';

function ResultTable({ result, days }) {
  const rows = [
    { label: 'Input cost', perRequest: result.perRequest.inputCost, period: result.period.inputCost },
    { label: 'Output cost', perRequest: result.perRequest.outputCost, period: result.period.outputCost },
    { label: 'Total cost', perRequest: result.perRequest.totalCost, period: result.period.totalCost, bold: true },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[360px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="py-2 font-medium">
              <span className="sr-only">Cost type</span>
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Per request
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Over {formatNumber(days)} {days === 1 ? 'day' : 'days'} ({formatNumber(result.totalRequests)} requests)
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-0">
              <th scope="row" className={`py-2.5 text-left ${row.bold ? 'font-semibold' : 'font-normal text-muted'}`}>
                {row.label}
              </th>
              <td className={`py-2.5 text-right tabular-nums ${row.bold ? 'font-semibold' : ''}`}>{formatCost(row.perRequest)}</td>
              <td className={`py-2.5 text-right tabular-nums ${row.bold ? 'font-semibold' : ''}`}>{formatCost(row.period)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Simulator() {
  const { modelOptions } = useModels();
  const { selectedModelId, setSelectedModelId, workload, result, loading, error } = useSimulator();
  const { selectedIds: comparisonIds } = useComparison();
  const [searchParams] = useSearchParams();

  // Models ticked for the "compare across models" section
  const [compareIds, setCompareIds] = useState([]);
  const comparison = useCostComparison(compareIds);

  // Pick a model when the page opens: the one from the link, or the first in the list
  useEffect(() => {
    const modelFromLink = searchParams.get('model');
    if (modelFromLink) {
      setSelectedModelId(modelFromLink);
    } else if (!selectedModelId && modelOptions.length > 0) {
      setSelectedModelId(modelOptions[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelOptions, searchParams]);

  function toggleCompareModel(id) {
    setCompareIds((previous) => {
      if (previous.includes(id)) return previous.filter((item) => item !== id);
      if (previous.length >= MAX_COMPARE_MODELS) return previous;
      return [...previous, id];
    });
  }

  const days = Number(workload.days) || 0;
  const mostExpensive = comparison.results.length > 0 ? comparison.results[comparison.results.length - 1].period.totalCost : 0;

  return (
    <>
      <PageHeader title="Cost simulator" description="Estimate what an API workload costs. Results update as you type." />

      <div className="mb-6 flex gap-3 rounded-lg border border-line bg-white p-4 text-sm text-muted">
        <Info size={18} className="mt-0.5 shrink-0 text-accent-600" aria-hidden="true" />
        <p>
          These are estimates. They use Modexa's standard price per 1M tokens and assume every request uses the token counts you enter. Prices come from USD sources and are shown with ₹ without currency conversion. Estimates leave out batch or caching discounts, fast-mode premiums,
          higher long-prompt rates, taxes and free tiers. A month is counted as 30 days and a year as 365 days.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="panel p-5 lg:col-span-2" aria-labelledby="inputs-heading">
          <h2 id="inputs-heading" className="mb-4 font-semibold">
            Workload
          </h2>
          <div className="mb-4">
            <label htmlFor="model" className="label">
              Model
            </label>
            <select id="model" className="input" value={selectedModelId} onChange={(event) => setSelectedModelId(event.target.value)}>
              {modelOptions.length === 0 && <option value="">Loading models…</option>}
              {modelOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.provider})
                </option>
              ))}
            </select>
          </div>
          <WorkloadForm />
        </section>

        <section className="panel p-5 lg:col-span-3" aria-labelledby="results-heading" aria-live="polite">
          <h2 id="results-heading" className="mb-4 font-semibold">
            Estimated cost
          </h2>

          {error && <ErrorState message={error} />}

          {!error && !result && <p className="text-sm text-muted">{loading ? 'Calculating…' : 'Fix the highlighted inputs to see the estimate.'}</p>}

          {!error && result && (
            <div className={loading ? 'opacity-60' : ''}>
              <p className="mb-4 text-sm text-muted">
                {result.model.name} · {formatCost(result.model.inputPrice)} input and {formatCost(result.model.outputPrice)} output per 1M tokens
              </p>
              <ResultTable result={result} days={days} />

              <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line">
                {[
                  { label: 'Per day', value: result.dailyCost },
                  { label: 'Per month', value: result.monthlyCost },
                  { label: 'Per year', value: result.yearlyCost },
                ].map((item) => (
                  <div key={item.label} className="bg-white p-3 sm:p-4">
                    <dt className="text-xs text-muted sm:text-sm">{item.label}</dt>
                    <dd className="mt-1 text-base font-semibold tabular-nums sm:text-xl">{formatCost(item.value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>
      </div>

      <section className="panel mt-6 p-5" aria-labelledby="compare-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="compare-heading" className="font-semibold">
              Compare across models
            </h2>
            <p className="mt-1 text-sm text-muted">Tick 2 to {MAX_COMPARE_MODELS} models to see what the same workload costs on each.</p>
          </div>
          {comparisonIds.length >= 2 && (
            <button type="button" className="btn btn-secondary" onClick={() => setCompareIds(comparisonIds)}>
              Use my comparison list
            </button>
          )}
        </div>

        <fieldset className="mt-4">
          <legend className="sr-only">Models to compare</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {modelOptions.map((option) => {
              const checked = compareIds.includes(option.id);
              const disabled = !checked && compareIds.length >= MAX_COMPARE_MODELS;
              return (
                <label key={option.id} className={`flex items-center gap-2.5 rounded-md border border-line px-3 py-2 text-sm ${disabled ? 'opacity-50' : 'cursor-pointer hover:bg-canvas'}`}>
                  <input type="checkbox" className="h-4 w-4 accent-accent-600" checked={checked} disabled={disabled} onChange={() => toggleCompareModel(option.id)} />
                  <span className="truncate">{option.name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {comparison.error && <p className="mt-4 text-sm text-red-600">{comparison.error}</p>}

        {comparison.results.length > 0 && (
          <div className={`mt-6 overflow-x-auto ${comparison.loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-muted">
                  <th scope="col" className="py-2 font-medium">
                    Model
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Over {formatNumber(days)} {days === 1 ? 'day' : 'days'}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Per month
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Per year
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparison.results.map((item) => (
                  <tr key={item.model.id} className="border-b border-line last:border-0">
                    <th scope="row" className="py-3 pr-4 text-left font-medium">
                      <span className="block">
                        {item.model.name}
                        {item.isCheapest && <span className="ml-2 rounded bg-accent-50 px-1.5 py-0.5 text-xs font-medium text-accent-700">Lowest</span>}
                      </span>
                      <span
                        className="mt-1.5 block h-1.5 rounded bg-accent-600"
                        style={{ width: mostExpensive > 0 ? `${Math.max(2, (item.period.totalCost / mostExpensive) * 100)}%` : '2%' }}
                        aria-hidden="true"
                      />
                    </th>
                    <td className="py-3 text-right font-medium tabular-nums">{formatCost(item.period.totalCost)}</td>
                    <td className="py-3 text-right tabular-nums">{formatCost(item.monthlyCost)}</td>
                    <td className="py-3 text-right tabular-nums">{formatCost(item.yearlyCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
