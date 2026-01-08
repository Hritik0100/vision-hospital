'use client';

import { useEffect, useState, useCallback } from 'react';
import { Droplet, Plus, Clock, CheckCircle, Search } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { DonorFormModal, type DonorFormData } from '@/components/blood-bank/DonorFormModal';
import type { BloodGroup } from '@/types/healthcare';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const DONORS_STORAGE_KEY = 'blood_bank_donors';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  REQUESTED: {
    label: 'Requested',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Clock,
  },
  MATCHING: {
    label: 'Matching Donors',
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    icon: Search,
  },
  FULFILLED: {
    label: 'Fulfilled',
    color: 'bg-green-100 text-green-700 border-green-200',
    icon: CheckCircle,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: Clock,
  },
};

interface BloodRequest {
  request_id: string;
  blood_group: BloodGroup;
  quantity_units: number;
  status: 'REQUESTED' | 'MATCHING' | 'FULFILLED' | 'CANCELLED';
  requested_at: string;
  fulfilled_at?: string;
  hospital_id: string;
}

interface Donor {
  _id: string;
  full_name: string;
  mobile_number: string;
  gender: string;
  age: number;
  blood_group: BloodGroup;
  blood_pressure: string;
  email?: string;
  registered_at: string;
}

export default function BloodBank() {
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [donorModalOpen, setDonorModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [quantity, setQuantity] = useState('1');

  const loadDonorsFromStorage = useCallback((): Donor[] | null => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem(DONORS_STORAGE_KEY);
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      console.error('Failed to parse donors from storage', error);
      return null;
    }
  }, []);

  const saveDonorsToStorage = useCallback((data: Donor[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DONORS_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save donors to storage', error);
    }
  }, []);

  // Load initial data (requests remain mock; donors from storage if present)
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setRequests([
        {
          request_id: 'REQ001',
          blood_group: 'O+',
          quantity_units: 4,
          status: 'MATCHING',
          requested_at: new Date(Date.now() - 3600000).toISOString(),
          hospital_id: 'HOSP001',
        },
        {
          request_id: 'REQ002',
          blood_group: 'A-',
          quantity_units: 2,
          status: 'FULFILLED',
          requested_at: new Date(Date.now() - 7200000).toISOString(),
          fulfilled_at: new Date(Date.now() - 1800000).toISOString(),
          hospital_id: 'HOSP001',
        },
      ]);

      const storedDonors = loadDonorsFromStorage();
      if (storedDonors && storedDonors.length) {
        setDonors(storedDonors);
      } else {
        setDonors([]);
      }
      setLoading(false);
    }, 500);
  }, [loadDonorsFromStorage]);

  const handleSubmitRequest = async () => {
    if (!bloodGroup || !quantity || parseInt(quantity) < 1) {
      toast.error('Please fill in all fields correctly');
      return;
    }

    try {
      setSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      const newRequest: BloodRequest = {
        request_id: `REQ${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        blood_group: bloodGroup,
        quantity_units: parseInt(quantity),
        status: 'REQUESTED',
        requested_at: new Date().toISOString(),
        hospital_id: 'HOSP001',
      };

      setRequests([newRequest, ...requests]);
      toast.success('Blood request submitted successfully');
      setDialogOpen(false);
      setBloodGroup('O+');
      setQuantity('1');
    } catch (error: any) {
      console.error('Failed to submit blood request:', error);
      toast.error('Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDonorSubmit = async (formData: DonorFormData) => {
    try {
      setSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      const newDonor: Donor = {
        _id: `DON${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        full_name: formData.full_name,
        mobile_number: formData.mobile_number,
        gender: formData.gender,
        age: parseInt(formData.age),
        blood_group: formData.blood_group as BloodGroup,
        blood_pressure: formData.blood_pressure,
        email: formData.email,
        registered_at: new Date().toISOString(),
      };

      const updatedDonors = [newDonor, ...donors];
      setDonors(updatedDonors);
      saveDonorsToStorage(updatedDonors);
      toast.success('Successfully registered as a blood donor!');
      setDonorModalOpen(false);
    } catch (error: any) {
      console.error('Failed to register donor:', error);
      toast.error('Failed to register as donor');
    } finally {
      setSubmitting(false);
    }
  };

  const activeRequests = requests.filter(r => r.status === 'REQUESTED' || r.status === 'MATCHING');
  const fulfilledRequests = requests.filter(r => r.status === 'FULFILLED');

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Droplet className="h-12 w-12 text-primary mx-auto" />
            </div>
            <p className="text-muted-foreground">Loading blood bank...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-border py-4 px-6 sticky top-0 z-10 shadow-sm"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2 tracking-tight">
                <Droplet className="h-6 w-6 text-primary" />
                Blood Bank
              </h1>
              <p className="text-sm text-muted-foreground">Digital blood request and matching system</p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => setDonorModalOpen(true)}
              >
                🩸 Donate Blood
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Request Blood
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Request Blood Units</DialogTitle>
                    <DialogDescription>
                      Submit a verified blood request. The system will automatically match with available donors.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="blood-group">Blood Group</Label>
                      <Select value={bloodGroup} onValueChange={(value) => setBloodGroup(value as BloodGroup)}>
                        <SelectTrigger id="blood-group">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {BLOOD_GROUPS.map(group => (
                            <SelectItem key={group} value={group}>{group}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity (units)</Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="Enter number of units"
                      />
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-900">
                        <strong>Note:</strong> No WhatsApp or manual coordination required. The system handles donor matching automatically.
                      </p>
                    </div>
                    <Button
                      onClick={handleSubmitRequest}
                      disabled={submitting}
                      className="w-full"
                    >
                      {submitting ? 'Submitting...' : 'Submit Request'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-foreground">{activeRequests.length}</div>
              <p className="text-sm text-muted-foreground mt-1">Pending fulfillment</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Fulfilled Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">{fulfilledRequests.length}</div>
              <p className="text-sm text-muted-foreground mt-1">Successfully completed</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Donors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-foreground">{donors.length}</div>
              <p className="text-sm text-muted-foreground mt-1">Registered donors</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-foreground">{requests.length}</div>
              <p className="text-sm text-muted-foreground mt-1">All time</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Blood Requests Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="mb-4">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              Recent Blood Requests
            </h2>
            <p className="text-sm text-muted-foreground">
              Track status of all blood requests
            </p>
          </div>

          {requests.length > 0 ? (
            <div className="space-y-3">
              {requests.map((request, index) => {
                const config = statusConfig[request.status] || statusConfig.REQUESTED;
                const StatusIcon = config.icon;

                return (
                  <motion.div
                    key={request.request_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * index }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="text-3xl">🩸</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="font-semibold text-lg text-foreground">{request.blood_group}</span>
                                <span className="text-muted-foreground">{request.quantity_units} units</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(request.requested_at).toLocaleString()}
                              </div>
                              {request.fulfilled_at && (
                                <div className="text-sm text-green-600 mt-1">
                                  Fulfilled {new Date(request.fulfilled_at).toLocaleString()}
                                </div>
                              )}
                            </div>
                            <Badge className={config.color}>
                              <StatusIcon className="mr-1 h-3 w-3" />
                              {config.label}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground font-mono ml-4">
                            {request.request_id}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Droplet className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No blood requests yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click "Request Blood" to create your first request
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Blood Donors Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="mb-4">
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
              Registered Blood Donors
            </h2>
            <p className="text-sm text-muted-foreground">
              {donors.length} donor{donors.length !== 1 ? 's' : ''} registered in the system
            </p>
          </div>

          {donors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {donors.map((donor, index) => (
                <motion.div
                  key={donor._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-semibold text-blue-700 text-sm">
                            {donor.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm text-foreground">{donor.full_name}</h3>
                            <p className="text-xs text-muted-foreground">{donor.gender}, {donor.age} years</p>
                          </div>
                        </div>
                        <Badge className={
                          donor.blood_group === 'O+' ? 'bg-red-100 text-red-800' :
                          donor.blood_group === 'O-' ? 'bg-red-200 text-red-900' :
                          donor.blood_group === 'A+' ? 'bg-blue-100 text-blue-800' :
                          donor.blood_group === 'A-' ? 'bg-blue-200 text-blue-900' :
                          donor.blood_group === 'B+' ? 'bg-green-100 text-green-800' :
                          donor.blood_group === 'B-' ? 'bg-green-200 text-green-900' :
                          donor.blood_group === 'AB+' ? 'bg-purple-100 text-purple-800' :
                          'bg-purple-200 text-purple-900'
                        }>
                          {donor.blood_group}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Mobile:</span>
                          <span className="font-medium">{donor.mobile_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Blood Pressure:</span>
                          <span className="font-medium">{donor.blood_pressure}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Registered:</span>
                          <span className="font-medium text-xs">{new Date(donor.registered_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Droplet className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No registered donors yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click "Donate Blood" to register as a blood donor
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-6">
              <div className="space-y-2 text-sm text-foreground">
                <p className="font-semibold flex items-center gap-2 tracking-tight">
                  <CheckCircle size={16} className="text-green-600" />
                  Automated Blood Matching System
                </p>
                <p>
                  All blood requests are automatically processed through our intelligent matching system.
                  No manual coordination, WhatsApp groups, or phone calls required.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Powered by Convex for real-time updates and secure database management
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Donor Form Modal */}
      <DonorFormModal
        isOpen={donorModalOpen}
        onClose={() => setDonorModalOpen(false)}
        onSubmit={handleDonorSubmit}
        isLoading={submitting}
      />
    </div>
    </AppLayout>
  );
}
