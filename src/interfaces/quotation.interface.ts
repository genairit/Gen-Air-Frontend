import type {
  TQuotationKind,
  TQuotationStatus,
  TQuotationSystem,
  TQuotationLifecycleAction,
  TQuotationRestorableStatus,
  TQuotationCancellationKind,
} from "../constants/quotation.constant";

import type {
  TQuotationProjectKind,
  TQuotationProjectRole,
} from "../constants/quotation-sharing.constant";

import type { ITimelineEntry } from "./project.interface";
import type { SaleTypeType } from "../constants/sale-type.constant";
import type { IQuotationTaskLink } from "./task-quotation.interface";
import type { IPaymentStage } from "./payment-configuration.interface";

export type {
  TQuotationStatus,
  TQuotationSystem,
  TQuotationConfirmation,
} from "../constants/quotation.constant";

export interface ICatalogueItem {
  id: string;
  sku: string;
  unit: string;
  price: string;
  brand: string;
  status: string;
  preference: string;
  description: string;
  notForSale?: boolean;
  equipmentRole: string;
  includesRemote: boolean;
  equipmentTypes: string[];
  systemType: string | null;
  directoryCategory?: string;
  capacityBtu: number | null;
  includesThermostat: boolean;
  directorySystem?: string | null;
}
export interface IQuotationCancellation {
  reason: string;
  cancelledAt: string;
  cancelledById: string;
  cancelledByName: string;
  restoredAt: string | null;
  restoredById: string | null;
  restoredByName: string | null;
  kind: TQuotationCancellationKind;
  fromStatus: TQuotationRestorableStatus;
}
export interface IQuotationRejection {
  reason: string;
  rejectedAt: string;
  rejectedById: string;
  rejectedByName: string;
  resubmittedAt: string | null;
  resubmittedById: string | null;
}
export interface IQuotationLine {
  id: string;
  sku: string;
  unit: string;
  quantity: string;
  location: string;
  description: string;
  quotedPrice: string;
  equipmentRole: string;
  circuit: string | null;
  catalogueItemId: string;
  includesRemote: boolean;
  /** The catalogue status of the item right now ("nosell" = marked not for sale). */
  catalogueStatus?: string;
  controlKind: string | null;
  capacityBtu: number | null;
  parentItemId: string | null;
  includesThermostat: boolean;
  equipmentType: string | null;
  /** The catalogue wording, present on quotes not yet approved; used to bold the words a person added. */
  catalogueDescription?: string;
  requestedCapacityBtu: number | null;
}
export interface IQuotationSection {
  id: string;
  title: string;
  brand: string | null;
  floorId?: string | null;
  items: IQuotationLine[];
  floorName?: string | null;
  systemType: TQuotationSystem;
}
export interface IQuotationFloor {
  floorId: string;
  floorName: string;
}

export interface IQuotationFloorGroup {
  floorId: string | null;
  floorName: string | null;
  companies: { brand: string | null; sections: IQuotationSection[] }[];
}

export interface IQuotationWarning {
  key: string;
  text: string;
  acknowledged: boolean;
}
export interface IQuotation {
  id: string;
  date: string;
  brand: string;
  number: string;
  vatRate: string;
  version: number;
  brands: string[];
  updatedAt: string;
  customerId: string;
  /** Printed on the customer PDF before the standard terms. */
  title: string;
  customerNote: string;
  customerName?: string;
  internalNotes: string;
  kind?: TQuotationKind;
  discountPercent: string;
  projectId: string | null;
  status: TQuotationStatus;
  paymentTermsNote: string;
  developerPercent?: string;
  orderedAt?: string | null;
  archivedAt?: string | null;
  taskContextLocked?: boolean;
  taskProjectLocked?: boolean;
  salesAgentId: string | null;
  projectName?: string | null;
  paymentTerms: string | null;
  sections: IQuotationSection[];
  warnings: IQuotationWarning[];
  salesAgentName?: string | null;
  saleType?: SaleTypeType | null;
  fromQuotationId?: string | null;
  taskLinks?: IQuotationTaskLink[];
  paymentSchedule: IPaymentStage[];
  targetPretaxAmount: string | null;
  rejectionHistory: IQuotationRejection[];
  apartmentLinks?: IQuotationApartmentLink[];
  lifecycleHistory?: IQuotationLifecycleEvent[];
  cancellationHistory: IQuotationCancellation[];
  primaryProject?: IQuotationPrimaryProject | null;
  apartmentOfferType?: "standard" | "upgrade" | null;
  cancelledFromStatus: TQuotationRestorableStatus | null;
  totals: {
    vat: string;
    total: string;
    pretax: string;
    subtotal: string;
    discount: string;
  };
}

export interface IQuotationPrimaryProject {
  id: string;
  name: string;
  code: string;
  kind: TQuotationProjectKind;
  automaticQuotation?: boolean;
}
export interface IQuotationApartment {
  apartmentId: string;
  floor: number | null;
  apartmentNumber: string | null;
  endCustomerName: string | null;
}
export interface IQuotationApartmentLink extends IQuotationApartment {
  available: boolean;
}
export interface IQuotationApartmentOptions {
  apartments: IQuotationApartment[];
  building: IQuotationPrimaryProject;
}
export interface IProjectQuotation extends IQuotation {
  sharedCount: number;
  sharedFromCode: string | null;
  sharedApartmentNumbers: string[];
  projectRole: TQuotationProjectRole;
  customerState?: "waiting" | "accepted" | null;
}
export interface IProjectQuotationPage {
  total: number;
  nextCursor: string | null;
  items: IProjectQuotation[];
}
export interface IQuotationPage {
  items: IQuotation[];
  nextCursor: string | null;
}
export interface IQuotationListQuery {
  search: string;
  mine?: boolean;
  archived?: boolean;
  followUp?: boolean;
  batchCursor: string | null;
  status: TQuotationStatus | null;
}

export interface IQuotationConfirmationView {
  title: string;
  description: string;
  actionLabel: string;
}

export interface IQuotationTimelineEntry extends ITimelineEntry {
  createdAt: string;
}

export interface IQuotationLifecycleEvent {
  id: string;
  actorId: string;
  actorName: string;
  occurredAt: string;
  quotationId: string;
  reason: string | null;
  quotationVersion: number;
  toStatus: TQuotationStatus;
  fromStatus: TQuotationStatus;
  action: TQuotationLifecycleAction;
}

export interface IQuotationEditorState {
  busy: boolean;
  dirty: boolean;
  deleted: boolean;
  retry: () => void;
  error: string | null;
  commandBusy: boolean;
  quotation: IQuotation;
  requiresReload: boolean;
  commandForbidden: boolean;
  deleteError: string | null;
  hasVersionConflict: boolean;
  remove: () => Promise<void>;
  reload: () => Promise<boolean>;
  restore: () => Promise<boolean>;
  resubmit: () => Promise<boolean>;
  update: (quotation: IQuotation) => void;
  cancel: (reason: string) => Promise<boolean>;
  reject: (reason: string) => Promise<boolean>;
  acknowledge: (keys: string[]) => Promise<void>;
  transition: (status: TQuotationStatus) => Promise<boolean>;
  updateSalesAgent: (salesAgentId: string | null) => Promise<boolean>;
}
export interface IQuotationProjectChoice {
  id: string;
  name: string;
}
export interface IQuotationSalesAgent {
  id: string;
  lastName: string;
  firstName: string;
  employeeNumber: string;
}
export interface IQuotationSalesAgentChoice {
  id: string;
  name: string;
}
export type TQuotationSaveLine = Pick<
  IQuotationLine,
  | "id"
  | "catalogueItemId"
  | "parentItemId"
  | "description"
  | "quotedPrice"
  | "quantity"
  | "location"
  | "circuit"
  | "requestedCapacityBtu"
>;
export interface IQuotationSaveSection extends Pick<
  IQuotationSection,
  "id" | "title" | "systemType" | "brand" | "floorId" | "floorName"
> {
  items: TQuotationSaveLine[];
}
export interface IQuotationSavePayload extends Pick<
  IQuotation,
  | "version"
  | "customerId"
  | "projectId"
  | "salesAgentId"
  | "date"
  | "brand"
  | "brands"
  | "paymentTerms"
  | "paymentTermsNote"
  | "paymentSchedule"
  | "discountPercent"
  | "developerPercent"
  | "targetPretaxAmount"
  | "apartmentOfferType"
  | "saleType"
  | "internalNotes"
  | "title"
  | "customerNote"
> {
  sections: IQuotationSaveSection[];
}

export interface IQuotationStatusCounts {
  all: number;
  draft: number;
  review: number;
  approved: number;
  cancelled: number;
  /** Sent to the customer 3+ days ago and still unanswered. */
  followUp: number;
}
export interface IQuotationCircuit {
  id: string;
  key: string;
  indoor: string;
  outdoor: string;
  ratio: string | null;
}

export interface IQuotationPaymentRow {
  text: string;
  amount: string;
  percent: string;
}
export interface IQuotationLineGroup {
  line: IQuotationLine;
  controls: IQuotationLine[];
}

export interface IRecommendedCloneCommand {
  sourceId: string;
  targetBrand: string;
  sourceVersion: number;
  idempotencyKey: string;
}

export interface IQuotationActionAvailability {
  available: boolean;
  forbidden: boolean;
}
