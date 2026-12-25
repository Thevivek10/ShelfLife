import { formatDaysLeft, formatExpiry } from '../utils/format';
import ConfirmButton from './ConfirmButton';
import { EmptyState } from './Feedback';
import { Badge } from './StatusBadge';

const TONES = { expired: 'critical', expiring: 'warning', ok: 'good' };

export default function BatchTable({ batches, onRemove }) {
  const inStock = batches
    .filter((batch) => batch.quantity > 0)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  if (inStock.length === 0) {
    return <EmptyState title="No stock">Add a batch to start selling this product.</EmptyState>;
  }

  const next = inStock.find((batch) => batch.status !== 'expired');
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Batch</th>
            <th className="number">Quantity</th>
            <th>Expiry date</th>
            <th>Status</th>
            <th>
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {inStock.map((batch) => (
            <tr key={batch._id} className={batch === next ? 'next-batch' : undefined}>
              <td>
                {batch.batchNo}
                {batch === next && <small>Sold first</small>}
              </td>
              <td className="number">{batch.quantity}</td>
              <td>{formatExpiry(batch.expiryDate)}</td>
              <td>
                <Badge tone={TONES[batch.status]}>{formatDaysLeft(batch.daysLeft)}</Badge>
              </td>
              <td className="number">
                <ConfirmButton confirmLabel="Remove batch" onConfirm={() => onRemove(batch)}>
                  Remove
                </ConfirmButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
