import { useState } from 'react';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import useApi from '../hooks/useApi';
import { describeBatches, formatTime } from '../utils/format';

const TYPES = { ADDED: 'Added', SOLD: 'Sold', REMOVED: 'Removed' };

export default function HistoryPage() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(
    `/movements?page=${page}${type && `&type=${type}`}`,
  );

  function changeType(event) {
    setType(event.target.value);
    setPage(1);
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={reload}>{error}</ErrorMessage>;

  return (
    <>
      <div className="page-head">
        <h1>History</h1>
        <label className="field field-inline">
          <span>Show</span>
          <select value={type} onChange={changeType}>
            <option value="">Everything</option>
            {Object.entries(TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {data.movements.length === 0 ? (
        <EmptyState title="Nothing here yet">
          Stock you add, sell or remove will be listed here.
        </EmptyState>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Product</th>
                <th>Action</th>
                <th className="number">Quantity</th>
                <th>Batches</th>
              </tr>
            </thead>
            <tbody>
              {data.movements.map((movement) => (
                <tr key={movement._id}>
                  <td>{formatTime(movement.createdAt)}</td>
                  <td>{movement.productName}</td>
                  <td>{TYPES[movement.type]}</td>
                  <td className="number">{movement.quantity}</td>
                  <td>
                    {movement.type === 'SOLD'
                      ? describeBatches(movement.batches)
                      : movement.batches.map((batch) => batch.batchNo).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.totalPages > 1 && (
        <div className="pager">
          <button
            type="button"
            className="button-quiet"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Newer
          </button>
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            className="button-quiet"
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Older
          </button>
        </div>
      )}
    </>
  );
}
