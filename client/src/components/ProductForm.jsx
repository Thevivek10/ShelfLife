import useSubmit from '../hooks/useSubmit';
import { ErrorMessage } from './Feedback';
import Field from './Field';

export default function ProductForm({ product, submitLabel, onSave, onCancel }) {
  const { onSubmit, busy, error } = useSubmit(onSave);

  return (
    <form className="card form-row" onSubmit={onSubmit}>
      <Field
        label="Product name"
        name="name"
        defaultValue={product?.name}
        maxLength={100}
        required
        autoFocus
      />
      <Field
        label="Category"
        name="category"
        defaultValue={product?.category}
        maxLength={50}
        placeholder="General"
      />
      <Field
        label="Minimum stock"
        name="minStock"
        type="number"
        min="0"
        step="1"
        defaultValue={product?.minStock ?? 0}
        required
      />
      <div className="form-actions">
        <button className="button-primary" disabled={busy}>
          {submitLabel}
        </button>
        <button type="button" className="button-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
    </form>
  );
}
