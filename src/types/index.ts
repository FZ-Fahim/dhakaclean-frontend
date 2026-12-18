export interface WasteCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  examples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt?: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  area: string;
  address: string;
  contactPhone?: string;
  acceptedTypes: string[];
  isActive: boolean;
}

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export interface RequestWasteItem {
  _id?: string;
  categoryId: string;
  categoryName: string;
  unitPrice: number;
  estimatedWeight: number;
  actualWeight: number;
  description?: string;
  wasteImage?: string;
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenterId?: string;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: "PENDING" | "PROCESSED";
}

export interface StatusHistoryEntry {
  status: RequestStatus;
  note: string;
  updatedBy: string;
  timestamp: string;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  operatorId?: string;
  operatorName?: string;
  operatorPhone?: string;
  items: RequestWasteItem[];
  pickupAddress: string;
  serviceAreaId: string;
  areaName: string;
  city: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  confirmedDate?: string;
  confirmedTimeSlot?: string;
  collectionDate?: string;
  collectionProofImage?: string;
  collectionNotes?: string;
  estimatedFee: number;
  finalFee: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  _id: string;
  requestId: string;
  requestNumber: string;
  customerId: string;
  transactionId: string;
  valId?: string;
  bankTranId?: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  verifiedAt?: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}
