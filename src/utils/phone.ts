/** tel: link for a phone number, or null when there's no number to call (e.g. "No phone"). */
export function telHref(phone: string | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d+]/g, '');
  return digits.replace(/\D/g, '').length >= 7 ? `tel:${digits}` : null;
}
