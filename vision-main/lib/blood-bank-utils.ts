import type { BloodGroup } from '@/types/healthcare';

/**
 * Blood Bank Utilities
 * Helper functions for donor validation and blood matching
 */

// Blood group compatibility map
// Shows which blood groups can donate to which groups
const COMPATIBILITY_MAP: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"], // Universal donor
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"], // Universal recipient
};

/**
 * Check if a donor can donate to a requested blood group
 */
export function canDonorDonateToGroup(
  donorGroup: BloodGroup,
  requestedGroup: BloodGroup
): boolean {
  const compatible = COMPATIBILITY_MAP[donorGroup] || [];
  return compatible.includes(requestedGroup);
}

/**
 * Get all compatible donor groups for a requested blood group
 */
export function getCompatibleDonorGroups(
  requestedGroup: BloodGroup
): BloodGroup[] {
  const compatible: BloodGroup[] = [];
  
  Object.entries(COMPATIBILITY_MAP).forEach(([donor, recipients]) => {
    if (recipients.includes(requestedGroup)) {
      compatible.push(donor as BloodGroup);
    }
  });
  
  return compatible;
}

/**
 * Get blood group color for UI display
 */
export function getBloodGroupColor(
  bloodGroup: BloodGroup
): { bg: string; text: string; border: string } {
  const colors: Record<
    BloodGroup,
    { bg: string; text: string; border: string }
  > = {
    "O+": { bg: "bg-red-100", text: "text-red-800", border: "border-red-200" },
    "O-": { bg: "bg-red-200", text: "text-red-900", border: "border-red-300" },
    "A+": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200" },
    "A-": { bg: "bg-blue-200", text: "text-blue-900", border: "border-blue-300" },
    "B+": { bg: "bg-green-100", text: "text-green-800", border: "border-green-200" },
    "B-": {
      bg: "bg-green-200",
      text: "text-green-900",
      border: "border-green-300",
    },
    "AB+": {
      bg: "bg-purple-100",
      text: "text-purple-800",
      border: "border-purple-200",
    },
    "AB-": {
      bg: "bg-purple-200",
      text: "text-purple-900",
      border: "border-purple-300",
    },
  };

  return (
    colors[bloodGroup] || {
      bg: "bg-gray-100",
      text: "text-gray-800",
      border: "border-gray-200",
    }
  );
}

/**
 * Validate donor form data
 */
export interface DonorValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateDonorForm(data: {
  full_name: string;
  mobile_number: string;
  age: string | number;
  blood_group: string;
  blood_pressure: string;
  weight: string | number;
  email?: string;
}): DonorValidationResult {
  const errors: Record<string, string> = {};

  // Validate full name
  if (!data.full_name || data.full_name.trim().length < 2) {
    errors.full_name = "Full name must be at least 2 characters";
  }

  // Validate mobile number (10 digits)
  const mobileDigits = data.mobile_number.replace(/\D/g, "");
  if (mobileDigits.length !== 10) {
    errors.mobile_number = "Mobile number must be exactly 10 digits";
  }

  // Validate age
  const age = typeof data.age === "string" ? parseInt(data.age) : data.age;
  if (isNaN(age) || age < 18 || age > 65) {
    errors.age = "Age must be between 18 and 65 years";
  }

  // Validate blood group
  const validGroups = Object.keys(COMPATIBILITY_MAP);
  if (!validGroups.includes(data.blood_group)) {
    errors.blood_group = "Invalid blood group selected";
  }

  // Validate blood pressure (basic check for format)
  if (!data.blood_pressure || data.blood_pressure.trim().length < 3) {
    errors.blood_pressure = "Blood pressure is required";
  }

  // Validate weight
  const weight =
    typeof data.weight === "string" ? parseFloat(data.weight) : data.weight;
  if (isNaN(weight) || weight < 45) {
    errors.weight = "Weight must be at least 45 kg";
  }

  // Validate email if provided
  if (data.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.email = "Invalid email format";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Check if a donor is eligible to donate
 */
export function checkDonorEligibility(data: {
  age: number;
  weight: number;
  blood_pressure?: string;
  diseases?: string;
  medications?: string;
}): {
  eligible: boolean;
  reasons: string[];
  warnings: string[];
} {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // Age check
  if (data.age < 18) {
    reasons.push("Must be at least 18 years old");
  }
  if (data.age > 65) {
    reasons.push("Must be 65 years or younger");
  }

  // Weight check
  if (data.weight < 45) {
    reasons.push("Must weigh at least 45 kg");
  }

  // Diseases check
  if (data.diseases && data.diseases.toLowerCase() !== "none") {
    const notAllowed = [
      "hiv",
      "hepatitis",
      "syphilis",
      "malaria",
      "tuberculosis",
    ];
    const hasForbidden = notAllowed.some((disease) =>
      data.diseases!.toLowerCase().includes(disease)
    );
    if (hasForbidden) {
      reasons.push("Has one or more disqualifying medical conditions");
    }
  }

  // Medications check
  if (data.medications && data.medications.toLowerCase() !== "none") {
    const bloodThinners = ["warfarin", "coumadin", "heparin"];
    const hasThinners = bloodThinners.some((med) =>
      data.medications!.toLowerCase().includes(med)
    );
    if (hasThinners) {
      warnings.push("Currently on blood thinners - may need to wait");
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    warnings,
  };
}

/**
 * Format donation date to human-readable string
 */
export function formatDonationDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Unknown";
  }
}

/**
 * Calculate days since last donation
 */
export function daysSinceDonation(lastDonationDate?: string): number | null {
  if (!lastDonationDate) return null;

  const last = new Date(lastDonationDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - last.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Check if donor is eligible to donate again (56 days minimum between donations)
 */
export function canDonorDonateAgain(lastDonationDate?: string): boolean {
  if (!lastDonationDate) return true;

  const days = daysSinceDonation(lastDonationDate);
  if (days === null) return true;

  return days >= 56; // Minimum 56 days between donations
}

/**
 * Get donor initials for avatar
 */
export function getDonorInitials(fullName: string): string {
  return fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
