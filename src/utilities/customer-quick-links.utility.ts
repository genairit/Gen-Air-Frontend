import { toDialablePhone } from "./phone.utility";

/** Gmail on the web opens a new message to the customer; empty when there is no address. */
export const toGmailComposeHref = (email: string | null, name: string): string | null =>
  email
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&body=${encodeURIComponent(`שלום ${name},\n\n`)}`
    : null;

/** WhatsApp Web chat with the number (international digits, no plus); empty when the number cannot be dialled. */
export const toWhatsAppHref = (phone: string | null): string | null => {
  const dialable = phone ? toDialablePhone(phone) : null;
  return dialable ? `https://web.whatsapp.com/send?phone=${dialable.replace(/\D/g, "")}` : null;
};
