import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { productsApi } from '../api/endpoints';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import Field from '../components/Field';
import ProductForm from '../components/ProductForm';
import { StockBadge } from '../components/StatusBadge';
import useApi from '../hooks/useApi';

const normalizeSearch = (value) => value.trim().replace(/\s+/g, ' ').toLowerCase();

export default function ProductsPage() {
  const { data, error, loading, reload } = useApi('/products');
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  async function createProduct(details) {
    const { product } = await productsApi.create(details);
    // A new product has no stock yet, so go straight to where batches are added
    navigate(`/products/${product._id}`);
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage onRetry={reload}>{error}</ErrorMessage>;

  const normalizedSearch = normalizeSearch(search);
  const filteredProducts = data.products.filter((product) => {
    const name = normalizeSearch(product.name);
    const category = normalizeSearch(product.category ?? '');
    return name.includes(normalizedSearch) || category.includes(normalizedSearch);
  });

  return (
    <>
      <div className="page-head">
        <h1>Products</h1>
        {!adding && (
          <button type="button" className="button-primary" onClick={() => setAdding(true)}>
            Add product
          </button>
        )}
      </div>
      {adding && (
        <ProductForm
          submitLabel="Add product"
          onSave={createProduct}
          onCancel={() => setAdding(false)}
        />
      )}
      {data.products.length === 0 ? (
        <EmptyState title="No products yet">Add a product, then add its first batch.</EmptyState>
      ) : (
        <>
          <Field
            label="Search products"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {filteredProducts.length === 0 ? (
            <EmptyState title="No products match your search" />
          ) : (
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="extra-column">Category</th>
                    <th className="number">Can be sold</th>
                    <th className="number extra-column">Minimum</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <Link to={`/products/${product._id}`}>{product.name}</Link>
                      </td>
                      <td className="extra-column">{product.category}</td>
                      <td className="number">{product.sellableStock}</td>
                      <td className="number extra-column">{product.minStock}</td>
                      <td>
                        <StockBadge status={product.stockStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
