// Single source of truth for the real business contact details (CLAUDE.md).
// Used across header, footer, product page, checkout, and WhatsApp CTAs.
export const PHONE_DISPLAY = "+91 77808 62658";
export const PHONE_TEL = "+917780862658";
export const WHATSAPP_NUMBER = "917780862658";
export const SHOP_ADDRESS = "Lalbazar, near Eves Garden School, Srinagar";

// Prefilled WhatsApp deep link. Keep the message honest and specific.
export function whatsappUrl(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
