export type Location = "DX" | "FR" | "PO" | "CO";

export type ClaimCategory =
  | "Standard"
  | "BG"
  | "Return"
  | "Internal"
  | "Other";

export type Status =
  | "New"
  | "Filed with Vendor"
  | "Customer Resolution"
  | "Awaiting Credit"
  | "On Hold"
  | "Closed-Full"
  | "Closed-Partial"
  | "Denied";

export interface ClaimType {
  name: string;
  category: ClaimCategory;
  notes?: string;
}

export interface Vendor {
  name: string;
  active: boolean;
  notes?: string;
}

export interface Person {
  name: string;
  email?: string;
  active: boolean;
  onDigest: boolean;
  notes?: string;
}

export interface CreditTrack {
  source?: string;
  filedDate?: string;
  receivedDate?: string;
  amount?: number;
}

export interface Issue {
  id: string;
  dateOpened: string;
  status: Status;
  location: Location;
  customer: string;
  amountAtRisk?: number;
  claimType: string;
  supplier?: string;
  dateFiledWithVendor?: string;
  vendorClaimNumber?: string;
  materials: CreditTrack;
  labor: CreditTrack;
  owner: string;
  photosFolderUrl?: string;
  notes?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewIssueInput {
  location: Location;
  claimType: string;
  customer: string;
  supplier?: string;
  amountAtRisk?: number;
  notes?: string;
  owner: string;
  createdBy: string;
}
