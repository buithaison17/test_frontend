export function formatPrice(price) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(price) || 0)} ₫`;
}
