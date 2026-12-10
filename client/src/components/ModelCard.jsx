import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';
import { formatPrice, formatContext, formatDate, formatCapability, getHostname } from '../utils/format';

export default function ModelCard({ model }) {
  const { isSelected, isFull, addModel, removeModel } = useComparison();
  const selected = isSelected(model._id);

  return (
    <article className="panel p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-base font-semibold">
              <Link to={`/models/${model._id}`} className="hover:text-accent-700">
                {model.name}
              </Link>
            </h2>
            <span className="text-sm text-muted">{model.provider ? model.provider.name : ''}</span>
          </div>
          <p className="mt-2 text-sm text-muted">{model.description}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Capabilities">
            {model.capabilities.map((capability) => (
              <li key={capability} className="tag">
                {formatCapability(capability)}
              </li>
            ))}
          </ul>
        </div>

        <dl className="grid shrink-0 grid-cols-3 gap-5 text-sm lg:w-72">
          <div>
            <dt className="text-muted">Context</dt>
            <dd className="mt-0.5 font-medium">{formatContext(model.contextWindow)}</dd>
          </div>
          <div>
            <dt className="text-muted">Input / 1M</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatPrice(model.inputPrice)}</dd>
          </div>
          <div>
            <dt className="text-muted">Output / 1M</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatPrice(model.outputPrice)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          Pricing from{' '}
          <a href={model.pricingSourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-ink">
            {getHostname(model.pricingSourceUrl)}
          </a>
          , verified {formatDate(model.lastVerifiedAt)}
        </p>
        <div className="flex gap-2">
          <Link to={`/models/${model._id}`} className="btn btn-secondary">
            View details
          </Link>
          {selected ? (
            <button type="button" className="btn btn-primary" onClick={() => removeModel(model._id)} aria-label={`Remove ${model.name} from comparison`}>
              <Check size={16} aria-hidden="true" /> Added
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addModel(model._id)}
              disabled={isFull}
              title={isFull ? 'You can compare up to 4 models' : undefined}
              aria-label={`Add ${model.name} to comparison`}
            >
              <Plus size={16} aria-hidden="true" /> Compare
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
