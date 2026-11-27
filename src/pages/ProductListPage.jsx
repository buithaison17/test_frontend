import sampleProducts from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
  const sortedProducts = [...sampleProducts].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id,
  );

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button type="button" data-testid="add-button" className="btn-add">
          Thêm sản phẩm
        </button>
      </div>
      <ProductTable products={sortedProducts} />
    </section>
  );
}
