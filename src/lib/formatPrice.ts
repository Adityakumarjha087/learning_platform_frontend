// Course prices are whole rupees; a price of zero reads better as "Free".
export function formatPrice(price: number): string {
  return price > 0 ? `₹${price}` : 'Free';
}
