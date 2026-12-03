export const quotationCustomerKey = (authorization: number, id: string, version: number | null) =>
  ["quotation-customer", authorization, id, version] as const;
