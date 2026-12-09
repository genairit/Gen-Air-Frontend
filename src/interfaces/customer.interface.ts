import type { IApiCustomer } from "./api.interface";
import type { SaleTypeType } from "../constants/sale-type.constant";
import type { IPaymentStage } from "./payment-configuration.interface";
import type { IValidationResult } from "./validation-result.interface";
import type { ClientKindType } from "../constants/client-kind.constant";
import type { PaymentTermsType } from "../constants/payment-terms.constant";
import type { PrioritySyncStatusType } from "../constants/priority-sync.constant";
import type { TFieldType } from "../components/TextField/constants/textfield.constants";
import type { ProjectDetailFieldSetType } from "../constants/project-detail-field-set.constant";

export interface ICustomerSyncFilter {
  id: string;
  label: string;
  status: PrioritySyncStatusType | null;
}

export type TCustomerSyncStepState = "done" | "active" | "failed" | "waiting";

export interface ICustomerSyncStep {
  title: string;
  caption: string;
  state: TCustomerSyncStepState;
}

export interface ICustomerDetailField {
  label: string;
  isLtr: boolean;
  field: keyof Pick<IApiCustomer, "name" | "taxId" | "address" | "contactName" | "phone" | "email">;
}

export interface ICreateCustomerPayload {
  name: string;
  taxId: string;
  phone: string;
  email: string;
  address: string;
  saleType?: SaleTypeType | null;
  paymentSchedule?: IPaymentStage[];
  clientKind: ClientKindType | null;
  paymentTerms?: PaymentTermsType | null;
  customerType: ProjectDetailFieldSetType;
}

export type ICustomerCreateRequest = Omit<
  ICreateCustomerPayload,
  "phone" | "email" | "taxId" | "clientKind" | "saleType"
> & {
  taxId: string | null;
  clientKind?: ClientKindType;
  saleType?: SaleTypeType | null;
  primaryContactId?: string | null;
  contactName?: string | null;
  phone: string | null;
  email: string | null;
};

export type TCustomerUpdateRequest = Partial<
  Omit<ICustomerCreateRequest, "contactName" | "primaryContactId">
>;

export type CustomerFormFieldType = Exclude<
  keyof ICreateCustomerPayload,
  "customerType" | "clientKind" | "saleType" | "paymentTerms" | "paymentSchedule"
>;

export type TCustomerFormErrors = Partial<Record<keyof ICreateCustomerPayload, string>>;

export interface ICustomerFormField {
  label: string;
  isLtr: boolean;
  maxLength: number;
  hint: string | null;
  placeholder: string;
  inputType: TFieldType;
  field: CustomerFormFieldType;
  validator: (value: string) => IValidationResult;
}

export interface ICustomerOwnContactField extends Omit<ICustomerFormField, "field"> {
  field: "phone" | "email";
}

export type CustomerDuplicateReason = "tax_id" | "phone" | "email" | "name";

export interface ICustomerDuplicate {
  id: string;
  name: string;
  taxId: string | null;
  phone: string | null;
  email: string | null;
  reasons: CustomerDuplicateReason[];
}

export interface ICustomerDuplicateQuery {
  name?: string;
  phone?: string;
  email?: string;
  taxId?: string;
  excludeId?: string;
}
