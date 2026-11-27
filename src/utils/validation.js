const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export function validateProduct(form) {
  const errors = {};
  const trimmedName = String(form.name ?? '').trim();
  const trimmedSku = String(form.sku ?? '').trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!SKU_REGEX.test(trimmedSku)) {
    errors.sku = 'SKU phải có dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)';
  }

  if (!form.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceStr = String(form.price ?? '').trim();
  const priceNum = Number(priceStr);
  if (priceStr === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockStr = String(form.stock ?? '').trim();
  const stockNum = Number(stockStr);
  if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}
