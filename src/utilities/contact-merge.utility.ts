import type { ICustomerContact } from "../interfaces/customer-contact.interface";

/** "דנה כהן · אדריכלית · 050…" for the pick list; empty details are left out. */
export const contactMergeLabel = (
  contact: Pick<ICustomerContact, "name" | "role" | "phone" | "email">,
) => [contact.name, contact.role, contact.phone, contact.email].filter(Boolean).join(" · ");
