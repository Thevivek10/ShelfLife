import { Link } from 'react-router';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import { StatusIcon } from '../components/StatusBadge';
import useApi from '../hooks/useApi';
import { formatDaysLeft, formatExpiry } from '../utils/format';

function Tile({ tone, label, value }) {
  return (
    <div className="tile">
      <span className="tile-label">
        <StatusIcon tone={tone} />
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}

function Panel({ title, note, empty, items, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="muted">{note}</p>
      {items.length === 0 ? (
        <p className="all-clear">
          <StatusIcon tone="good" />
          {empty}
        </p>
      ) : (
        <ul className="rows">{items.map(children)}</ul>
      )}
    </section>
  );
}

const batchRow = (batch) => (
  <li key={batch._id}>
    <div>
      <Link to={`/products/${batch.productId}`}>{batch.name}</Link>
      <small>
        Batch {batch.batchNo}, {batch.quantity} left
      </small>
    </div>
    <div className="rows-end">
      {formatDaysLeft(batch.daysLeft)}
      <small>{formatExpiry(batch.expiryDate)}</small>
    </div>
  </li>
);

export default function DashboardPage() {
  const { data, error, loading, reload } = useApi('/dashboard');

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={reload}>{error}</ErrorMessage>;

  const { summary, expiringSoonDays } = data;
  return (
    <>
      <h1>Dashboard</h1>
      {summary.products === 0 ? (
        <EmptyState title="Your shelves are empty">
          <Link to="/products">Add your first product</Link> to start tracking stock and expiry
          dates.
        </EmptyState>
      ) : (
        <>
          <div className="tiles">
            <Tile tone="critical" label="Expired batches" value={summary.expired} />
            <Tile
              tone="warning"
              label={`Expiring in ${expiringSoonDays} days`}
              value={summary.expiringSoon}
            />
            <Tile tone="serious" label="Low on stock" value={summary.lowStock} />
            <Tile tone="neutral" label="Products" value={summary.products} />
          </div>
          <div className="panels">
            <Panel
              title="Expired"
              note="Take these off the shelf. They can't be sold."
              empty="Nothing has expired"
              items={data.expired}
            >
              {batchRow}
            </Panel>
            <Panel
              title="Expiring soon"
              note="Sell these first."
              empty={`Nothing expires in the next ${expiringSoonDays} days`}
              items={data.expiringSoon}
            >
              {batchRow}
            </Panel>
            <Panel
              title="Low on stock"
              note="At or below the minimum you set."
              empty="Every product is above its minimum"
              items={data.lowStock}
            >
              {(product) => (
                <li key={product._id}>
                  <div>
                    <Link to={`/products/${product._id}`}>{product.name}</Link>
                    <small>{product.category}</small>
                  </div>
                  <div className="rows-end">
                    {product.sellableStock} left
                    <small>Minimum {product.minStock}</small>
                  </div>
                </li>
              )}
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
