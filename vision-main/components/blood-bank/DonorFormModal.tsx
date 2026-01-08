import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export interface DonorFormData {
  full_name: string;
  mobile_number: string;
  gender: string;
  age: string;
  blood_group: string;
  blood_pressure: string;
  diseases: string;
  medications: string;
  last_donation_date: string;
  weight: string;
  email: string;
}

interface DonorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: DonorFormData) => void;
  isLoading?: boolean;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];
const FORM_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export function DonorFormModal({ isOpen, onClose, onSubmit, isLoading = false }: DonorFormModalProps) {
  const [formData, setFormData] = useState<DonorFormData>({
    full_name: '',
    mobile_number: '',
    gender: '',
    age: '',
    blood_group: '',
    blood_pressure: '',
    diseases: '',
    medications: '',
    last_donation_date: '',
    weight: '',
    email: '',
  });

  const [timeRemaining, setTimeRemaining] = useState(FORM_TIMEOUT);
  const [errors, setErrors] = useState<Partial<Record<keyof DonorFormData, string>>>({});
  const [qrCodeError, setQrCodeError] = useState(false);

  const resetFormData = useCallback(() => {
    setFormData({
      full_name: '',
      mobile_number: '',
      gender: '',
      age: '',
      blood_group: '',
      blood_pressure: '',
      diseases: '',
      medications: '',
      last_donation_date: '',
      weight: '',
      email: '',
    });
    setErrors({});
    setQrCodeError(false);
    setTimeRemaining(FORM_TIMEOUT);
  }, []);

  const handleClose = useCallback(() => {
    resetFormData();
    onClose();
  }, [onClose, resetFormData]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1000) {
          clearInterval(timer);
          handleClose();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [handleClose, isOpen]);

  useEffect(() => {
    if (isOpen) return;
    const id = requestAnimationFrame(() => resetFormData());
    return () => cancelAnimationFrame(id);
  }, [isOpen, resetFormData]);

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof DonorFormData, string>> = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.mobile_number.trim()) {
      newErrors.mobile_number = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(formData.mobile_number.replace(/\D/g, ''))) {
      newErrors.mobile_number = 'Please enter a valid 10-digit mobile number';
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else if (parseInt(formData.age) < 18 || parseInt(formData.age) > 65) {
      newErrors.age = 'Age must be between 18 and 65 years';
    }

    if (!formData.blood_group) {
      newErrors.blood_group = 'Blood group is required';
    }

    if (!formData.blood_pressure.trim()) {
      newErrors.blood_pressure = 'Blood pressure is required';
    }

    if (!formData.weight) {
      newErrors.weight = 'Weight is required';
    } else if (parseFloat(formData.weight) < 45) {
      newErrors.weight = 'Minimum weight should be 45 kg';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
      handleClose();
    }
  };

  const handleChange = (field: keyof DonorFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span className="text-3xl">🩸</span>
              Donate Blood
            </h2>
            <p className="text-sm text-gray-600 mt-1">Complete the form to register as a blood donor</p>
          </div>
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ color: timeRemaining < 300000 ? '#dc2626' : '#6b7280' }}
              className="text-right"
            >
              <div className="text-sm font-medium">
                Time remaining: <span className="font-bold">{formatTime(timeRemaining)}</span>
              </div>
            </motion.div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Main Content - Split Layout */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left Side - QR Code with Gradient */}
          <div className="w-1/2 bg-linear-to-br from-blue-500 via-teal-500 to-teal-600 p-8 flex flex-col items-center justify-center overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center w-full"
            >
              <h3 className="text-4xl font-bold text-white mb-8">Blood Donor Form</h3>
              
              {/* QR Code Display */}
              <div className="w-full max-w-xs mx-auto bg-white rounded-2xl shadow-2xl p-8 mb-8">
                <div className="w-full aspect-square bg-white rounded-xl flex flex-col items-center justify-center border-4 border-white overflow-hidden">
                  {!qrCodeError ? (
                    <img
                      src="/donate-blood-qr.png"
                      alt="Blood donation form QR code"
                      className="w-full h-full object-contain"
                      onError={() => setQrCodeError(true)}
                    />
                  ) : (
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2">QR Code Image Not Found</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-white font-medium">
                  Scan this QR code with your phone to access the donation form
                </p>
                <a
                  href="https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=DQSIkWdsW0yxEjajBLZtrQAAAAAAAAAAAAN__nyOKeJUMjkwRE9OMEU2UEtWUE5aTjVNQUxNMUZMWS4u"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm text-white underline hover:text-blue-100 transition-colors font-medium"
                >
                  Or open form directly
                </a>
              </div>
            </motion.div>
          </div>

          {/* Right Side - Donor Form */}
          <div className="w-1/2 p-8 overflow-y-auto bg-white">
            <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="full_name" className="text-sm font-semibold text-gray-800">Full Name *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  placeholder="Enter your full name"
                  className={`text-sm ${errors.full_name ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                />
                {errors.full_name && (
                  <div className="flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {errors.full_name}
                  </div>
                )}
              </div>

              {/* Mobile Number */}
              <div className="space-y-2">
                <Label htmlFor="mobile_number" className="text-sm font-semibold text-gray-800">Mobile Number *</Label>
                <Input
                  id="mobile_number"
                  value={formData.mobile_number}
                  onChange={(e) => handleChange('mobile_number', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className={`text-sm ${errors.mobile_number ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                />
                {errors.mobile_number && (
                  <div className="flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {errors.mobile_number}
                  </div>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-800">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="your-email@example.com"
                  className={`text-sm ${errors.email ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                />
                {errors.email && (
                  <div className="flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {errors.email}
                  </div>
                )}
              </div>

              {/* Gender & Age */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gender" className="text-sm font-semibold text-gray-800">Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleChange('gender', value)}>
                    <SelectTrigger id="gender" className={`text-sm bg-gray-50 ${errors.gender ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDERS.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.gender && (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" />
                      {errors.gender}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age" className="text-sm font-semibold text-gray-800">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                    placeholder="Years"
                    min="18"
                    max="65"
                    className={`text-sm ${errors.age ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                  />
                  {errors.age && (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" />
                      {errors.age}
                    </div>
                  )}
                </div>
              </div>

              {/* Blood Group & Weight */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="blood_group" className="text-sm font-semibold text-gray-800">Blood Group *</Label>
                  <Select value={formData.blood_group} onValueChange={(value) => handleChange('blood_group', value)}>
                    <SelectTrigger id="blood_group" className={`text-sm bg-gray-50 ${errors.blood_group ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map((bg) => (
                        <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.blood_group && (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" />
                      {errors.blood_group}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight" className="text-sm font-semibold text-gray-800">Weight (kg) *</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    placeholder="kg"
                    min="45"
                    step="0.1"
                    className={`text-sm ${errors.weight ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                  />
                  {errors.weight && (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3 w-3" />
                      {errors.weight}
                    </div>
                  )}
                </div>
              </div>

              {/* Blood Pressure */}
              <div className="space-y-2">
                <Label htmlFor="blood_pressure" className="text-sm font-semibold text-gray-800">Blood Pressure *</Label>
                <Input
                  id="blood_pressure"
                  value={formData.blood_pressure}
                  onChange={(e) => handleChange('blood_pressure', e.target.value)}
                  placeholder="e.g., 120/80"
                  className={`text-sm ${errors.blood_pressure ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                />
                {errors.blood_pressure && (
                  <div className="flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {errors.blood_pressure}
                  </div>
                )}
              </div>

              {/* Last Donation Date */}
              <div className="space-y-2">
                <Label htmlFor="last_donation_date" className="text-sm font-semibold text-gray-800">Last Donation Date</Label>
                <Input
                  id="last_donation_date"
                  type="date"
                  value={formData.last_donation_date}
                  onChange={(e) => handleChange('last_donation_date', e.target.value)}
                  className="text-sm bg-gray-50"
                  placeholder="dd-mm-yyyy"
                />
              </div>

              {/* Diseases */}
              <div className="space-y-2">
                <Label htmlFor="diseases" className="text-sm font-semibold text-gray-800">Any Existing Diseases or Medical Conditions</Label>
                <textarea
                  id="diseases"
                  value={formData.diseases}
                  onChange={(e) => handleChange('diseases', e.target.value)}
                  placeholder="List any diseases, medical conditions, or health issues (if none, leave blank)"
                  className="text-sm w-full h-20 p-3 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resize-none"
                />
              </div>

              {/* Medications */}
              <div className="space-y-2">
                <Label htmlFor="medications" className="text-sm font-semibold text-gray-800">Current Medications</Label>
                <textarea
                  id="medications"
                  value={formData.medications}
                  onChange={(e) => handleChange('medications', e.target.value)}
                  placeholder="List any medications you are currently taking (if none, leave blank)"
                  className="text-sm w-full h-20 p-3 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-6 border-t">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 text-sm"
                >
                  {isLoading ? 'Registering...' : 'Submit Donation Form'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isLoading}
                  className="flex-1 text-sm font-semibold"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
