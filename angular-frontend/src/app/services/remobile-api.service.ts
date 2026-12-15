import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AiEvaluationResponse,
  Complaint,
  EnvironmentalImpactSummary,
  Manufacturer,
  PickupRequest,
} from '../models/remobile.models';

@Injectable({ providedIn: 'root' })
export class RemobileApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  listPickups(): Observable<PickupRequest[]> {
    return this.http.get<PickupRequest[]>(`${this.base}/pickups/`);
  }

  registerDeviceAndPickup(payload: {
    manufacturer: number;
    brand: string;
    model: string;
    raw_imei: string;
    device_age_months: number;
    declared_condition: string;
    storage_gb: number;
    powers_on: boolean;
    data_erased_confirmed: boolean;
    pickup_address: string;
    pickup_date: string;
    pickup_window: string;
  }): Observable<PickupRequest> {
    return this.http.post<PickupRequest>(`${this.base}/pickups/register/`, payload);
  }

  getPickupQrUrl(requestCode: string): string {
    return `${this.base}/pickups/${encodeURIComponent(requestCode)}/qr/`;
  }

  updatePartnerStatus(
    requestCode: string,
    payload: { status: string; qr_token?: string; notes?: string }
  ): Observable<PickupRequest> {
    return this.http.post<PickupRequest>(
      `${this.base}/pickups/${encodeURIComponent(requestCode)}/partner-status/`,
      payload
    );
  }

  submitManufacturerInspection(
    requestCode: string,
    payload: {
      verified_condition: string;
      screen_status: string;
      battery_health_pct: number;
      reusable_components: string[];
      inspection_notes: string;
    }
  ): Observable<PickupRequest> {
    return this.http.post<PickupRequest>(
      `${this.base}/pickups/${encodeURIComponent(requestCode)}/inspect/`,
      payload
    );
  }

  completeRecycling(
    requestCode: string,
    payload: {
      recovered_components: string[];
      material_weight_grams: number;
      recycling_status: string;
    }
  ): Observable<{ certificate: string; status: string }> {
    return this.http.post<{ certificate: string; status: string }>(
      `${this.base}/pickups/${encodeURIComponent(requestCode)}/recycle/`,
      payload
    );
  }

  downloadCertificatePdf(requestCode: string): Observable<Blob> {
    return this.http.get(
      `${this.base}/pickups/${encodeURIComponent(requestCode)}/certificate/`,
      { responseType: 'blob' }
    );
  }

  evaluatePhoneImage(file: File): Observable<AiEvaluationResponse> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post<AiEvaluationResponse>(`${this.base}/ai/evaluate/`, formData);
  }

  getEnvironmentalImpact(): Observable<EnvironmentalImpactSummary> {
    return this.http.get<EnvironmentalImpactSummary>(`${this.base}/impact/`);
  }

  listManufacturers(): Observable<Manufacturer[]> {
    return this.http.get<Manufacturer[]>(`${this.base}/manufacturers/`);
  }

  updateManufacturerStatus(
    id: number,
    registration_status: 'PENDING' | 'APPROVED' | 'SUSPENDED'
  ): Observable<Manufacturer> {
    return this.http.patch<Manufacturer>(`${this.base}/manufacturers/${id}/`, {
      registration_status,
    });
  }

  listComplaints(): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.base}/complaints/`);
  }

  createComplaint(payload: {
    pickup_request: number | null;
    subject: string;
    description: string;
  }): Observable<Complaint> {
    return this.http.post<Complaint>(`${this.base}/complaints/`, payload);
  }
}
