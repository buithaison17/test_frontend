export default function ConfirmDialog({ product, deleting, onConfirm, onCancel }) {
  if (!product) return null;

  return (
    <div className="modal-backdrop">
      <div data-testid="confirm-dialog" className="confirm-dialog" role="dialog" aria-modal="true">
        <h2>Xác nhận xoá</h2>
        <p>
          Bạn có chắc muốn xoá sản phẩm <strong>{product.name}</strong> ({product.sku})?
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            data-testid="confirm-no"
            className="btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
