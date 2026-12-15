export type WorkspaceView =
  | "landing"
  | "customer"
  | "delivery"
  | "manufacturer"
  | "recycler"
  | "admin"
  | "impact"
  | "ai-evaluation";

export type ReturnStatus =
  | "Pickup Requested"
  | "Partner Assigned"
  | "Pickup Confirmed"
  | "Device Collected"
  | "In Transit"
  | "Received at Collection Centre"
  | "Under Inspection"
  | "Refurbishment / Recycling"
  | "Completed"
  | "Request Rejected";

export type DeviceCondition = "Excellent" | "Good" | "Fair" | "Poor";

export type ProcessingOutcome =
  | "Pending Triage"
  | "Refurbished"
  | "Component Recovery"
  | "Responsible Recycling";

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  rewardPoints: number;
  status: "Active" | "Suspended";
  joinedAt: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  zone: string;
  status: "Available" | "On Route" | "Inactive";
  completedPickups: number;
  rating: number;
}

export interface Manufacturer {
  id: string;
  name: string;
  brandsSupported: string[];
  processingCentreName: string;
  processingCentreAddress: string;
  contactEmail: string;
  registrationStatus: "Approved" | "Pending Review" | "Suspended";
  certificationCode: string;
  apiIntegrationReady: boolean;
  registeredAt: string;
}

export interface RecyclingPartner {
  id: string;
  facilityName: string;
  email: string;
  authorizationLicense: string;
  facilityAddress: string;
  capabilities: string[];
  registrationStatus: "Approved" | "Pending Review" | "Suspended";
  devicesProcessed: number;
}

export interface DamageFinding {
  category: string;
  detected: boolean;
  severity: "None" | "Minor" | "Moderate" | "Severe";
  description: string;
}

export interface AIEvaluationResult {
  conditionGrade: DeviceCondition | string;
  conditionScore: number;
  detectedDamages: DamageFinding[];
  recommendedAction: string;
  repairRecommendations: string[];
  estimatedRewardPoints: number;
  estimatedCarbonSavedKg: number;
  inspectorSummary: string;
  evaluatedAt: string;
  imageUsed?: string;
}

export interface TrackingEvent {
  timestamp: string;
  stage: string;
  actor: string;
  note: string;
}

export interface InspectionReport {
  inspectorName: string;
  inspectedAt: string;
  screenStatus: "Intact" | "Minor Scratches" | "Cracked / Broken Display";
  batteryHealthPct: number;
  hardwareFunctional: boolean;
  verifiedCondition: DeviceCondition;
  technicianNotes: string;
  verifiedRewardPoints: number;
}

export interface RecyclingProcessRecord {
  recyclerId: string;
  recyclerName: string;
  processedAt: string;
  reusableComponents: string[];
  processingType: "Refurbished" | "Component Recovery" | "Responsible Recycling";
  recoveredMaterialGrams: number;
  processingNotes: string;
}

export interface ReturnRequest {
  id: string;
  qrToken: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  brand: string;
  model: string;
  imeiLast4: string;
  deviceAgeMonths: number;
  declaredCondition: DeviceCondition;
  storageGb: number;
  powersOn: boolean;
  dataWipedConfirmed: boolean;
  reportedIssues: string;
  images: string[];
  manufacturerId: string;
  manufacturerName: string;
  assignedCollectionCentre: string;
  assignedRecyclerId: string | null;
  assignedRecyclerName: string | null;
  pickupDate: string;
  pickupWindow: string;
  pickupAddress: string;
  pickupCity: string;
  pickupPostalCode: string;
  pickupCoordinates: { lat: number; lng: number };
  assignedPartnerId: string | null;
  assignedPartnerName: string | null;
  qrVerifiedByCourier: boolean;
  status: ReturnStatus;
  processingOutcome: ProcessingOutcome;
  estimatedRewardPoints: number;
  awardedPoints: number;
  pointsCredited: boolean;
  carbonSavedKg: number;
  ewasteDivertedGrams: number;
  certificateId: string | null;
  rejectionReason?: string;
  aiEvaluation?: AIEvaluationResult;
  inspectionReport?: InspectionReport;
  recyclingRecord?: RecyclingProcessRecord;
  timeline: TrackingEvent[];
  createdAt: string;
}

export interface RewardTransaction {
  id: string;
  customerId: string;
  title: string;
  pointsDelta: number;
  createdAt: string;
  referenceId: string;
}

export interface AppNotification {
  id: string;
  recipientRole: "customer" | "delivery" | "manufacturer" | "recycler" | "admin";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ComplaintRecord {
  id: string;
  submittedBy: string;
  role: string;
  referenceId: string;
  subject: string;
  description: string;
  status: "Open" | "In Review" | "Resolved";
  resolutionNote?: string;
  createdAt: string;
}
