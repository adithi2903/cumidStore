import { PRICE, WHATSAPP_NUMBER, type Cover } from '../data/covers'

/** Builds the same kind of prefilled WhatsApp order message cumid.store uses. */
export function whatsappOrderLink(cover: Cover, quantity: number): string {
  const total = PRICE * quantity
  const message = [
    'Hi CUMID! 👋',
    `I’d like to pre-order ${quantity} × “${cover.name}” pocket diary (₹${PRICE} each, ₹${total} total + shipping).`,
    'Found it through the Cover Matcher ✨',
  ].join('\n')
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
