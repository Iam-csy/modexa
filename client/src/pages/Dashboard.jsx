import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PriceChart from '../components/PriceChart';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import useFetch from '../hooks/useFetch';
import { fetchOverview, fetchPricing } from '../services/api';
import { formatPrice, formatNumber } from '../utils/format';

const QUICK_LINKS = [
  { to: '/models', title: 'Explore models', text: 'Search and filter every model by provider, capability and price.' },
  { to: '/compare', title: 'Compare models', text: 'Put two to four models side by side for your workload.' },
  { to: '/simulator', title: 'Estimate costs', text: 'Work out what an API workload costs per day, month and year.' },
];

function ModelList({ title, items, emptyText, renderMeta }) {
  return (
    <section className="panel p-5" aria-labelledby={`${title}-heading`}>
      <h2 id={`${title}-heading`} className="font-semibold">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {items.map((item) => (
            <li key={item._id}>
              <Link to={`/models/${item._id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-accent-700">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.name}</span>
                  <span className="text-muted">{item.provider ? item.provider.name : ''}</span>
                </span>
                <span className="shrink-0 text-muted tabular-nums">{renderMeta(item)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Dashboard() {
  const overview = useFetch(fetchOverview);
  const pricing = useFetch(fetchPricing);

  const stats = overview.data
    ? [
        { label: 'AI models', value: formatNumber(overview.data.totalModels) },
        { label: 'Providers', value: formatNumber(overview.data.totalProviders) },
        { label: 'Average input price', value: formatPrice(overview.data.averageInputPrice), note: 'per 1M tokens' },
        { label: 'Average output price', value: formatPrice(overview.data.averageOutputPrice), note: 'per 1M tokens' },
      ]
    : [];

  return (
    <>
      <PageHeader title="Dashboard" description="A snapshot of the models and prices stored in Modexa. Every figure here is calculated by the API from the database." />

      {overview.error ? (
        <ErrorState message={overview.error} onRetry={overview.reload} />
      ) : (
        <>
          {/* Four stats in one bordered strip */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line shadow-soft lg:grid-cols-4">
            {overview.loading
              ? [1, 2, 3, 4].map((item) => (
                  <div key={item} className="bg-white p-5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="mt-3 h-8 w-20" />
                  </div>
                ))
              : stats.map((stat) => (
                  <div key={stat.label} className="bg-white p-5">
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="mt-1.5 text-2xl font-semibold tabular-nums">{stat.value}</p>
                    {stat.note && <p className="text-xs text-muted">{stat.note}</p>}
                  </div>
                ))}
          </div>

          <section className="panel mt-6 p-5" aria-labelledby="chart-heading">
            <h2 id="chart-heading" className="font-semibold">
              Price comparison
            </h2>
            <p className="mb-4 mt-1 text-sm text-muted">Input and output price per 1M tokens, highest output price first.</p>
            {pricing.loading && <Skeleton className="h-72 w-full" />}
            {pricing.error && <ErrorState message={pricing.error} onRetry={pricing.reload} />}
            {pricing.data && <PriceChart data={pricing.data} />}
          </section>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {overview.loading ? (
              <>
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
              </>
            ) : (
              <>
                <ModelList
                  title="Recently added"
                  items={overview.data.recentlyAdded}
                  emptyText="No models have been added yet."
                  renderMeta={(item) => `${formatPrice(item.inputPrice)} in`}
                />
                <ModelList
                  title="Most viewed"
                  items={overview.data.mostViewed}
                  emptyText="Nothing here yet. Open a few model pages and the most viewed ones will show up."
                  renderMeta={(item) => `${formatNumber(item.views)} views`}
                />
              </>
            )}
          </div>
        </>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {QUICK_LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="panel group p-5 transition-colors hover:border-accent-600">
            <span className="flex items-center justify-between font-semibold">
              {link.title}
              <ArrowRight size={16} className="text-muted group-hover:text-accent-600" aria-hidden="true" />
            </span>
            <span className="mt-1.5 block text-sm text-muted">{link.text}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
