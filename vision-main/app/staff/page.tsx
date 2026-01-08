'use client';

import { useEffect, useState } from 'react';
import { Users, UserCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { type StaffAvailability as StaffAvailabilityData } from '@/types/healthcare';
import { motion } from 'framer-motion';

export default function StaffAvailability() {
  const [staff, setStaff] = useState<StaffAvailabilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStaffData = async () => {
    try {
      setRefreshing(true);
      const data = await api.getStaffAvailability();
      setStaff(data);
    } catch (error) {
      console.error('Failed to load staff data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStaffData();
    const interval = setInterval(loadStaffData, 20000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Users className="h-12 w-12 text-primary mx-auto" />
            </div>
            <p className="text-muted-foreground">Loading staff data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!staff) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <p className="text-muted-foreground">Failed to load staff data</p>
        </div>
      </AppLayout>
    );
  }

  const doctorPercent = (staff.doctors_available / staff.doctors_total) * 100;
  const nursePercent = (staff.nurses_available / staff.nurses_total) * 100;
  const overallPercent = ((staff.doctors_available + staff.nurses_available) / (staff.doctors_total + staff.nurses_total)) * 100;

  const isOverloaded = doctorPercent < 60 || nursePercent < 60;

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
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                Staff Availability
              </h1>
              <p className="text-sm text-muted-foreground">Monitor doctor and nurse availability in real-time</p>
            </div>
            <Button
              onClick={loadStaffData}
              disabled={refreshing}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Alert Banner */}
        {isOverloaded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="bg-yellow-50 border-yellow-300">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">Staff Availability Alert</h3>
                    <p className="text-sm text-yellow-800">
                      Staff availability is below recommended levels. This contributes to increased hospital stress index.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Overall Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Overall Staff Status</CardTitle>
              <CardDescription>Combined availability across all staff</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-4xl font-bold text-foreground">
                      {staff.doctors_available + staff.nurses_available} / {staff.doctors_total + staff.nurses_total}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Total Staff Available</div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-lg px-4 py-2 ${
                      overallPercent >= 80
                        ? 'bg-green-100 text-green-700 border-green-200'
                        : overallPercent >= 60
                        ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                        : 'bg-red-100 text-red-700 border-red-200'
                    }`}
                  >
                    {overallPercent.toFixed(0)}%
                  </Badge>
                </div>
                <Progress value={overallPercent} className="h-3" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Staff Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Doctors */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <UserCheck className="h-5 w-5 text-blue-600" />
                    </div>
                    <CardTitle>Doctors</CardTitle>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      doctorPercent >= 80
                        ? 'bg-green-100 text-green-700 border-green-200'
                        : doctorPercent >= 60
                        ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                        : 'bg-red-100 text-red-700 border-red-200'
                    }
                  >
                    {doctorPercent.toFixed(0)}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-3xl font-bold text-green-700">{staff.doctors_available}</div>
                      <div className="text-sm text-green-600 mt-1">Available</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-3xl font-bold text-gray-700">{staff.doctors_total - staff.doctors_available}</div>
                      <div className="text-sm text-gray-600 mt-1">Off Duty</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Availability</span>
                      <span className="font-semibold">{staff.doctors_available} / {staff.doctors_total}</span>
                    </div>
                    <Progress value={doctorPercent} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Nurses */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-teal-100 rounded-lg">
                      <UserCheck className="h-5 w-5 text-teal-600" />
                    </div>
                    <CardTitle>Nurses</CardTitle>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      nursePercent >= 80
                        ? 'bg-green-100 text-green-700 border-green-200'
                        : nursePercent >= 60
                        ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                        : 'bg-red-100 text-red-700 border-red-200'
                    }
                  >
                    {nursePercent.toFixed(0)}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-3xl font-bold text-green-700">{staff.nurses_available}</div>
                      <div className="text-sm text-green-600 mt-1">Available</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-3xl font-bold text-gray-700">{staff.nurses_total - staff.nurses_available}</div>
                      <div className="text-sm text-gray-600 mt-1">Off Duty</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Availability</span>
                      <span className="font-semibold">{staff.nurses_available} / {staff.nurses_total}</span>
                    </div>
                    <Progress value={nursePercent} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="space-y-2 text-sm text-foreground">
                <p>
                  <strong>Note:</strong> This module provides a simplified view of staff availability for stress index calculations.
                  It is not a full HR management system.
                </p>
                <p>
                  Staff availability below 60% triggers a "High Load" indicator in the overall hospital stress assessment.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center text-xs text-muted-foreground"
        >
          <p>Last updated: {staff.last_updated ? new Date(staff.last_updated).toLocaleString() : 'Just now'}</p>
        </motion.div>
      </main>
    </div>
    </AppLayout>
  );
}
