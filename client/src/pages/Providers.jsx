import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import useFetch from '../hooks/useFetch';
import { fetchProviders } from '../services/api';
import { formatPrice } from '../utils/format';

export default function Providers() {
  const { data: providers, loading, error, reload } = useFetch(fetchProviders);

  return (
    <>
      <PageHeader title="Providers" description="The companies behind the models, with every model we have stored for them." />

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-48 w-full" />
          ))}
        </div>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {providers && providers.length === 0 && <EmptyState title="No providers yet" message="Run the seed script on the server to add providers and models." />}

      {providers && providers.length > 0 && (
        <div className="space-y-6">
          {providers.map((provider) => (
            <section key={provider._id} className="panel p-5" aria-labelledby={`provider-${provider._id}`}>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-accent-50 text-lg font-semibold text-accent-700" aria-hidden="true">
                  {provider.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 id={`provider-${provider._id}`} className="text-lg font-semibold">
                      {provider.name}
                    </h2>
                    <span className="text-sm text-muted">
                      {provider.modelCount} {provider.modelCount === 1 ? 'model' : 'models'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{provider.description}</p>
                  <a href={provider.website} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm text-accent-700 hover:underline">
                    {provider.website.replace(/^https?:\/\//, '')} <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <ul className="mt-5 divide-y divide-line border-t border-line">
                {provider.models.map((model) => (
                  <li key={model._id}>
                    <Link to={`/models/${model._id}`} className="flex items-center justify-between gap-4 py-2.5 text-sm hover:text-accent-700">
                      <span className="font-medium">{model.name}</span>
                      <span className="text-muted tabular-nums">
                        {formatPrice(model.inputPrice)} in · {formatPrice(model.outputPrice)} out
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
