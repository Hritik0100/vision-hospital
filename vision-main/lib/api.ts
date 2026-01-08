/**
 * API utilities connecting to Bed Detection Backend
 * Connects to Python Flask backend serving the bed detection model
 */

import type {
  BedData,
  StaffAvailability,
  BloodRequest,
  InfrastructureData,
  StressIndexData,
  HospitalSummary,
  DashboardMetrics,
  BloodGroup,
  StressLevel,
} from '@/types/healthcare';

// Mock data generators for development
const generateMockBeds = (): BedData[] => {
  const beds: BedData[] = [];
  for (let i = 1; i <= 48; i++) {
    const occupied_probability = Math.random();
    beds.push({
      bed_id: `B${i.toString().padStart(2, '0')}`,
      occupied_probability,
      confidence: 0.75 + Math.random() * 0.24,
      status: occupied_probability > 0.5 ? 'OCCUPIED' : 'FREE',
      last_updated: new Date().toISOString(),
    });
  }
  return beds;
};

// Base URL for the bed detection backend
const BED_DETECTION_API_BASE = typeof window !== 'undefined' 
  ? 'http://localhost:8080'  // Use localhost for development
  : 'http://localhost:8080';  // Adjust this as needed for production

// Utility function to make API requests
const makeApiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BED_DETECTION_API_BASE}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const response = await fetch(url, {
    ...defaultOptions,
    ...options,
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

const generateMockStressLevel = (occupancy: number, staffPercent: number): StressLevel => {
  if (occupancy > 85 || staffPercent < 50) return 'CRITICAL';
  if (occupancy > 70 || staffPercent < 70) return 'HIGH';
  return 'NORMAL';
};

/**
 * API Placeholders - these will call Azure backend endpoints
 */

export const api = {
  // Dashboard Overview
  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    // Get real bed occupancy data from the bed detection backend
    try {
      const beds = await api.getBeds();
      const occupied = beds.filter(bed => bed.status === 'OCCUPIED').length;
      const total = beds.length;
      const percent = total > 0 ? (occupied / total) * 100 : 0;

      const doctors_available = Math.floor(Math.random() * 5) + 10;
      const doctors_total = 15;
      const nurses_available = Math.floor(Math.random() * 10) + 20;
      const nurses_total = 35;

      const staffPercent = ((doctors_available + nurses_available) / (doctors_total + nurses_total)) * 100;
      const level = generateMockStressLevel(percent, staffPercent);

      return {
        bed_occupancy: { occupied, total, percent },
        staff: {
          doctors_available,
          doctors_total,
          nurses_available,
          nurses_total,
        },
        blood_availability: {
          active_requests: Math.floor(Math.random() * 5),
          pending_fulfillment: Math.floor(Math.random() * 3),
        },
        stress_index: {
          level,
          score: percent,
          contributing_factors: {
            bed_occupancy_percent: percent,
            staff_availability_percent: staffPercent,
            active_blood_requests: 2,
          },
          explanation: level === 'CRITICAL'
            ? `Hospital is under critical stress due to ${percent.toFixed(0)}% bed occupancy and ${staffPercent.toFixed(0)}% staff availability.`
            : level === 'HIGH'
            ? `Hospital is experiencing high load with ${percent.toFixed(0)}% bed occupancy.`
            : 'Hospital is operating normally with adequate capacity.',
          last_updated: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.warn('Failed to fetch dashboard metrics from backend, using mock data:', error);
      
      // Fallback to mock implementation
      await new Promise(resolve => setTimeout(resolve, 300));

      const occupied = Math.floor(Math.random() * 20) + 30;
      const total = 50;
      const percent = (occupied / total) * 100;

      const doctors_available = Math.floor(Math.random() * 5) + 10;
      const doctors_total = 15;
      const nurses_available = Math.floor(Math.random() * 10) + 20;
      const nurses_total = 35;

      const staffPercent = ((doctors_available + nurses_available) / (doctors_total + nurses_total)) * 100;
      const level = generateMockStressLevel(percent, staffPercent);

      return {
        bed_occupancy: { occupied, total, percent },
        staff: {
          doctors_available,
          doctors_total,
          nurses_available,
          nurses_total,
        },
        blood_availability: {
          active_requests: Math.floor(Math.random() * 5),
          pending_fulfillment: Math.floor(Math.random() * 3),
        },
        stress_index: {
          level,
          score: percent,
          contributing_factors: {
            bed_occupancy_percent: percent,
            staff_availability_percent: staffPercent,
            active_blood_requests: 2,
          },
          explanation: level === 'CRITICAL'
            ? `Hospital is under critical stress due to ${percent.toFixed(0)}% bed occupancy and ${staffPercent.toFixed(0)}% staff availability.`
            : level === 'HIGH'
            ? `Hospital is experiencing high load with ${percent.toFixed(0)}% bed occupancy.`
            : 'Hospital is operating normally with adequate capacity.',
          last_updated: new Date().toISOString(),
        },
      };
    }
  },

  // Bed Management
  getBeds: async (): Promise<BedData[]> => {
    // Call the bed detection backend API
    try {
      // Try to get real bed data from the backend
      const response = await makeApiRequest('/beds');
      return response;
    } catch (error) {
      console.warn('Failed to fetch bed data from backend, using mock data:', error);
      // Fallback to mock data if backend is not available
      return generateMockBeds();
    }
  },

  // Send an image for bed detection
  detectBedsFromImage: async (imageFile: File): Promise<{ success: boolean; beds: BedData[]; summary: any }> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    try {
      const response = await fetch(`${BED_DETECTION_API_BASE}/detect`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Detection failed: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error detecting beds from image:', error);
      throw error;
    }
  },

  updateBedState: async (bedId: string, occupied: boolean): Promise<void> => {
    // TODO: Replace with actual API call
    // Endpoint: POST /api/beds/:bedId/update
    await new Promise(resolve => setTimeout(resolve, 200));
    console.log(`[API Placeholder] Update bed ${bedId} to ${occupied ? 'occupied' : 'free'}`);
  },

  // Staff Availability
  getStaffAvailability: async (): Promise<StaffAvailability> => {
    // TODO: Replace with actual API call
    // Endpoint: GET /api/staff/availability
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      doctors_available: Math.floor(Math.random() * 5) + 10,
      doctors_total: 15,
      nurses_available: Math.floor(Math.random() * 10) + 20,
      nurses_total: 35,
      last_updated: new Date().toISOString(),
    };
  },

  // Blood Bank
  // Note: These functions are now called from BloodBank.tsx with Convex client
  // They are kept here as placeholders for reference
  requestBlood: async (bloodGroup: BloodGroup, quantity: number): Promise<BloodRequest> => {
    // This is now handled via Convex mutation in the component
    throw new Error("Use Convex client directly: convex.api.blood.requestBlood()");
  },

  getBloodRequests: async (): Promise<BloodRequest[]> => {
    // This is now handled via Convex query in the component
    throw new Error("Use Convex client directly: convex.api.blood.getBloodRequests()");
  },

  // Infrastructure
  getInfrastructure: async (): Promise<InfrastructureData> => {
    // TODO: Replace with actual API call
    // Endpoint: GET /api/infrastructure
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      total_beds: 50,
      icu_beds: 12,
      emergency_beds: 8,
      emergency_load_flag: Math.random() > 0.7,
      last_updated: new Date().toISOString(),
    };
  },

  // Stress Index & Explainability
  getStressIndex: async (): Promise<StressIndexData> => {
    // TODO: Replace with actual API call
    // Endpoint: GET /api/stress_index
    await new Promise(resolve => setTimeout(resolve, 300));
    const occupancy = Math.random() * 40 + 50;
    const staffPercent = Math.random() * 30 + 60;
    const level = generateMockStressLevel(occupancy, staffPercent);

    return {
      level,
      score: occupancy,
      contributing_factors: {
        bed_occupancy_percent: occupancy,
        staff_availability_percent: staffPercent,
        active_blood_requests: Math.floor(Math.random() * 5),
      },
      explanation: level === 'CRITICAL'
        ? `Hospital is under critical stress due to ${occupancy.toFixed(0)}% bed occupancy and ${staffPercent.toFixed(0)}% staff availability. Immediate resource allocation recommended.`
        : level === 'HIGH'
        ? `Hospital is experiencing high load with ${occupancy.toFixed(0)}% bed occupancy. Monitor closely for capacity issues.`
        : 'Hospital is operating normally with adequate capacity and staff availability.',
      last_updated: new Date().toISOString(),
    };
  },

  explainStressIndex: async (): Promise<string> => {
    // TODO: Replace with actual API call to Azure OpenAI
    // Endpoint: GET /api/explain_stress_index
    await new Promise(resolve => setTimeout(resolve, 500));
    return 'Based on real-time analysis of bed occupancy, staff availability, and active blood requests, the hospital is currently experiencing elevated stress levels. The AI model recommends monitoring ICU capacity closely and preparing for potential patient overflow scenarios.';
  },

  // Government Dashboard
  getHospitals: async (): Promise<HospitalSummary[]> => {
    // TODO: Replace with actual API call
    // Endpoint: GET /api/government/hospitals
    await new Promise(resolve => setTimeout(resolve, 400));
    const hospitals: HospitalSummary[] = [
      {
        hospital_id: 'HOSP001',
        hospital_name: 'City General Hospital',
        city: 'Mumbai',
        state: 'Maharashtra',
        stress_level: 'HIGH',
        bed_occupancy_percent: 78,
        last_updated: new Date().toISOString(),
      },
      {
        hospital_id: 'HOSP002',
        hospital_name: 'Central Medical Center',
        city: 'Mumbai',
        state: 'Maharashtra',
        stress_level: 'NORMAL',
        bed_occupancy_percent: 62,
        last_updated: new Date().toISOString(),
      },
      {
        hospital_id: 'HOSP003',
        hospital_name: 'District Health Facility',
        city: 'Pune',
        state: 'Maharashtra',
        stress_level: 'CRITICAL',
        bed_occupancy_percent: 91,
        last_updated: new Date().toISOString(),
      },
      {
        hospital_id: 'HOSP004',
        hospital_name: 'Regional Healthcare Complex',
        city: 'Nagpur',
        state: 'Maharashtra',
        stress_level: 'NORMAL',
        bed_occupancy_percent: 55,
        last_updated: new Date().toISOString(),
      },
    ];
    return hospitals;
  },
};
