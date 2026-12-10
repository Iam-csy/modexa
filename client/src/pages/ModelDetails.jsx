import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, ExternalLink, Plus, Check } from 'lucide-react';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import useFetch from '../hooks/useFetch';
import { fetchModel } from '../services/api';
import { useComparison } from '../context/ComparisonContext';
import { formatCapability, formatContext, formatDate, formatPrice, getHostname } from '../utils/format';

export default function ModelDetails() {
  const { id } = useParams();
  const { data: model, loading, error, reload } = useFetch(() => fetchModel(id), [id]);
  const { isSelected, isFull, addModel, removeModel } = useComparison();

  const backLink = (
    <Link to="/models" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
      <ArrowLeft size={16} aria-hidden="true" /> All models
    </Link>
  );

  if (loading) {
    return (
      <>
        {backLink}
        <Skeleton className="h-10 w-72" />
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {backLink}
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  }

  const selected = isSelected(model._id);

  const details = [
    { label: 'Provider', value: model.provider.name },
    { label: 'Context window', value: formatContext(model.contextWindow) },
    { label: 'Pricing unit', value: model.pricingUnit },
    { label: 'Added', value: formatDate(model.createdAt) },
    { label: 'Last updated', value: formatDate(model.updatedAt) },
  ];

  return (
    <>
      {backLink}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{model.name}</h1>
          <p className="mt-1 text-sm text-muted">by {model.provider.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/simulator?model=${model._id}`} className="btn btn-secondary">
            <Calculator size={16} aria-hidden="true" /> Estimate cost
          </Link>
          {selected ? (
            <button type="button" className="btn btn-primary" onClick={() => removeModel(model._id)}>
              <Check size={16} aria-hidden="true" /> In comparison
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => addModel(model._id)} disabled={isFull} title={isFull ? 'You can compare up to 4 models' : undefined}>
              <Plus size={16} aria-hidden="true" /> Add to comparison
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="panel p-5">
            <h2 className="font-semibold">About this model</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{model.description}</p>
            <h3 className="mb-2 mt-5 text-sm font-medium">Capabilities</h3>
            <ul className="flex flex-wrap gap-1.5">
              {model.capabilities.map((capability) => (
                <li key={capability} className="tag">
                  {formatCapability(capability)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">Capabilities are the features listed on the provider's pricing page, not benchmark results.</p>
          </section>

          <section className="panel p-5">
            <h2 className="font-semibold">Details</h2>
            <dl className="mt-3 divide-y divide-line text-sm">
              {details.map((item) => (
                <div key={item.label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="text-right font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="panel p-5">
            <h2 className="font-semibold">Pricing</h2>
            <p className="mb-4 text-xs text-muted">Original USD price per 1M tokens, displayed with ₹ (not converted)</p>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted">Input</dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums">{formatPrice(model.inputPrice)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Output</dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums">{formatPrice(model.outputPrice)}</dd>
              </div>
            </dl>
            {model.pricingNote && <p className="mt-4 rounded-md bg-canvas p-3 text-xs leading-relaxed text-muted">{model.pricingNote}</p>}
            <p className="mt-4 text-xs text-muted">Last verified {formatDate(model.lastVerifiedAt)}</p>
          </section>

          <section className="panel p-5">
            <h2 className="font-semibold">Official links</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href={model.pricingSourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent-700 hover:underline">
                  Pricing source ({getHostname(model.pricingSourceUrl)}) <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={model.officialModelUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent-700 hover:underline">
                  Model documentation <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={model.provider.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-accent-700 hover:underline">
                  {model.provider.name} website <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
