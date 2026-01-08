/**
 * Core data types for Healthcare Intelligence Platform
 * Frontend-only definitions - backend will be Azure services
 */

export type StressLevel = 'NORMAL' | 'HIGH' | 'CRITICAL';

export type BedStatus = 'FREE' | 'OCCUPIED';

export interface BedData {
  bed_id: string;
  occupied_probability: number;
  confidence: number;
  status: BedStatus;
  last_updated?: string;
}

export interface StaffAvailability {
  doctors_available: number;
  doctors_total: number;
  nurses_available: number;
  nurses_total: number;
  last_updated?: string;
}

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type BloodRequestStatus = 'REQUESTED' | 'MATCHING' | 'FULFILLED' | 'CANCELLED';

export interface Donor {
  _id: string;
  full_name: string;
  mobile_number: string;
  gender: string;
  age: number;
  blood_group: BloodGroup;
  blood_pressure: string;
  diseases: string;
  medications: string;
  last_donation_date?: string;
  weight: number;
  email?: string;
  registered_at: string;
  hospital_id: string;
  user_id: string;
}

export interface BloodRequest {
  _id: string;
  request_id?: string;
  blood_group: BloodGroup;
  quantity_units: number;
  status: BloodRequestStatus;
  requested_at: string;
  fulfilled_at?: string;
  fulfilled_by_donor_id?: string;
  hospital_id: string;
  user_id?: string;
}

export interface InfrastructureData {
  total_beds: number;
  icu_beds: number;
  emergency_beds: number;
  emergency_load_flag: boolean;
  last_updated?: string;
}

export interface StressIndexData {
  level: StressLevel;
  score: number;
  contributing_factors: {
    bed_occupancy_percent: number;
    staff_availability_percent: number;
    active_blood_requests: number;
  };
  explanation: string;
  last_updated: string;
}

export interface HospitalSummary {
  hospital_id: string;
  hospital_name: string;
  city: string;
  state: string;
  stress_level: StressLevel;
  bed_occupancy_percent: number;
  last_updated: string;
}

export interface DashboardMetrics {
  bed_occupancy: {
    occupied: number;
    total: number;
    percent: number;
  };
  staff: StaffAvailability;
  blood_availability: {
    active_requests: number;
    pending_fulfillment: number;
  };
  stress_index: StressIndexData;
}
