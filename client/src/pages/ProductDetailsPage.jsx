import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getErrorMessage } from '../api/client';
import { productsApi } from '../api/endpoints';
import BatchTable from '../components/BatchTable';
import ConfirmButton from '../components/ConfirmButton';
import { ErrorMessage, Loading, SuccessMessage } from '../components/Feedback';
import Field from '../components/Field';
import ProductForm from '../components/ProductForm';
import { StockBadge } from '../components/StatusBadge';
import useApi from '../hooks/useApi';
import useSubmit from '../hooks/useSubmit';
import { describeBatches } from '../utils/format';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useApi(`/products/${id}`);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  function finish(message) {
    setActionError('');
    setNotice(message);
    reload();
  }

  const sale = useSubmit(async ({ quantity }, form) => {
    setNotice('');
    const { movement } = await productsApi.sell(id, quantity);
    form.reset();
    finish(`Sold ${movement.quantity}: ${describeBatches(movement.batches)}.`);
  });

  const newBatch = useSubmit(async (batch, form) => {
    setNotice('');
    const { movement } = await productsApi.addBatch(id, batch);
    form.reset();
    finish(`Added ${movement.quantity} in batch ${movement.batches[0].batchNo}.`);
  });

  async function saveDetails(details) {
    await productsApi.update(id, details);
    setEditing(false);
    finish('Product updated.');
  }

  async function removeBatch(batch) {
    try {
      await productsApi.removeBatch(id, batch._id);
      finish(`Removed batch ${batch.batchNo}.`);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function deleteProduct() {
    try {
      await productsApi.remove(id);
      navigate('/products');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={reload}>{error}</ErrorMessage>;

  const { product } = data;
  return (
    <>
      <Link to="/products">All products</Link>
      {editing ? (
        <ProductForm
          product={product}
          submitLabel="Save changes"
          onSave={saveDetails}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div className="page-head">
          <div>
            <h1>{product.name}</h1>
            <p className="muted">
              {product.category}. Minimum stock {product.minStock}.
            </p>
          </div>
          <div className="page-actions">
            <button type="button" className="button-quiet" onClick={() => setEditing(true)}>
              Edit
            </button>
            <ConfirmButton confirmLabel="Delete product" onConfirm={deleteProduct}>
              Delete
            </ConfirmButton>
          </div>
        </div>
      )}
      <SuccessMessage>{notice}</SuccessMessage>
      <ErrorMessage>{actionError}</ErrorMessage>

      <div className="details">
        <section className="card">
          <div className="stock-line">
            <h2>Batches</h2>
            <span>
              <strong>{product.sellableStock}</strong> can be sold
            </span>
            <StockBadge status={product.stockStatus} />
          </div>
          <BatchTable batches={product.batches} onRemove={removeBatch} />
        </section>

        <div className="side">
          <form className="card" onSubmit={sale.onSubmit}>
            <h2>Record a sale</h2>
            <Field
              label="Quantity sold"
              name="quantity"
              type="number"
              min="1"
              step="1"
              required
              hint="Stock is taken from the batch that expires first."
            />
            <ErrorMessage>{sale.error}</ErrorMessage>
            <button className="button-primary" disabled={sale.busy || product.sellableStock === 0}>
              Record sale
            </button>
          </form>

          <form className="card" onSubmit={newBatch.onSubmit}>
            <h2>Add a batch</h2>
            <Field label="Batch number" name="batchNo" maxLength={30} required />
            <Field
              label="Quantity received"
              name="quantity"
              type="number"
              min="1"
              step="1"
              required
            />
            <Field label="Expiry date on the pack" name="expiryDate" type="date" required />
            <ErrorMessage>{newBatch.error}</ErrorMessage>
            <button className="button-secondary" disabled={newBatch.busy}>
              Add batch
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
