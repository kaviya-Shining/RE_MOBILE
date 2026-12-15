export type UserRole =
  | 'CUSTOMER'
  | 'DELIVERY_PARTNER'
  | 'MANUFACTURER'
  | 'RECYCLING_PARTNER'
  | 'ADMIN';

export const TRACKING_STAGES: readonly string[] = [
  'Pickup Requested',
  'Partner Assigned',
  'Pickup Confirmed',
  'Device Collected',
  'In Transit',
  'Received at Collection Centre',
  'Under Inspection',
  'Refurbishment / Recycling',
  'Completed',
];

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  available_points: number;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface Manufacturer {
  id: number;
  company_name: string;
  supported_brands: string[];
  api_integration_ready: boolean;
  registration_status: 'PENDING' | 'APPROVED' | 'SUSPENDED';
}

export interface TrackingEvent {
  id: number;
  stage: string;
  actor_label: string;
  notes: string;
  event_timestamp: string;
}

export interface PickupRequest {
  id: number;
  request_code: string;
  brand: string;
  model: string;
  masked_imei: string;
  qr_token: string;
  pickup_address: string;
  pickup_date: string;
  pickup_window: string;
  current_status: string;
  tracking_events: TrackingEvent[];
  created_at: string;
}

export interface DamageFinding {
  category: string;
  detected: boolean;
  severity: 'None' | 'Minor' | 'Moderate' | 'Severe';
  description: string;
}

export interface AiEvaluationResponse {
  preliminary_only: boolean;
  disclaimer: string;
  condition_grade: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  condition_score: number;
  recommended_action: string;
  detected_damages: DamageFinding[];
}

export interface EnvironmentalImpactSummary {
  measured_and_estimated: {
    collected: number | null;
    refurbished: number | null;
    recycled: number | null;
    ewaste_kg: number | null;
    co2_kg: number | null;
  };
  status_breakdown: { current_status: string; total: number }[];
}

export interface Complaint {
  id: number;
  pickup_request: number | null;
  subject: string;
  description: string;
  status: string;
  resolution_note: string;
  created_at: string;
}
