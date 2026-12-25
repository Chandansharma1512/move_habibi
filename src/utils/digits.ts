/** Keep only ASCII digits so price and similar fields reject letters. */
export function digitsOnly(value: string): string {
  return value.replace(/[^\d]/g, '');
}
