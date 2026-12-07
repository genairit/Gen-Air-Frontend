import type { BillStatusType } from "../constants/project-billing.constant";

export interface IApiDeveloperOrder {
  id: string;
  amount: string;
  isMain: boolean;
  projectId: string;
  notes: string | null;
  reference: string | null;
  orderDate: string | null;
}

export interface IApiAgreedPricesSummary {
  sum: number;
  apartmentCount: number;
  difference: number | null;
  pricedApartmentCount: number;
}

export interface IApiBuildingDeveloperDetails {
  profitPct: string | null;
  paymentTerms: string | null;
  tenantSheetUrl: string | null;
  retentionTerms: string | null;
  insuranceTerms: string | null;
}

export interface IBuildingDeveloperDetailsInput {
  tenantSheetUrl: string | null;
  developerProfitPct: string | null;
  developerPaymentTerms: string | null;
  developerRetentionTerms: string | null;
  developerInsuranceTerms: string | null;
}

export interface IBuildingDeveloperDetailsFormValues {
  profitPct: string;
  paymentTerms: string;
  tenantSheetUrl: string;
  retentionTerms: string;
  insuranceTerms: string;
}

export interface IApiDeveloperOrdersRead {
  total: number | null;
  orders: IApiDeveloperOrder[];
  agreedPrices: IApiAgreedPricesSummary;
  details: IApiBuildingDeveloperDetails;
}

export interface IDeveloperOrderInput {
  amount: string;
  isMain?: boolean;
  notes?: string | null;
  reference?: string | null;
  orderDate?: string | null;
}

export interface IApiProjectBill {
  id: string;
  details: string;
  projectId: string;
  notes: string | null;
  paidAt: string | null;
  dealNo: string | null;
  status: BillStatusType;
  billDate: string | null;
  receiptNo: string | null;
  approvedAt: string | null;
  paidAmount: string | null;
  taxInvoiceNo: string | null;
  submittedAmount: string | null;
}

export interface IApiBillingSummary {
  paid: number;
  submitted: number;
  balance: number | null;
  orderTotal: number | null;
}

export interface IApiProjectBillingRead {
  bills: IApiProjectBill[];
  summary: IApiBillingSummary;
}

export interface IProjectBillInput {
  details: string;
  notes?: string | null;
  paidAt?: string | null;
  dealNo?: string | null;
  status?: BillStatusType;
  billDate?: string | null;
  receiptNo?: string | null;
  approvedAt?: string | null;
  paidAmount?: string | null;
  taxInvoiceNo?: string | null;
  submittedAmount?: string | null;
}

export interface IBillFormValues {
  notes: string;
  paidAt: string;
  dealNo: string;
  details: string;
  billDate: string;
  receiptNo: string;
  approvedAt: string;
  paidAmount: string;
  taxInvoiceNo: string;
  status: BillStatusType;
  submittedAmount: string;
}

export interface IDeveloperOrderFormValues {
  notes: string;
  amount: string;
  isMain: boolean;
  reference: string;
  orderDate: string;
}
