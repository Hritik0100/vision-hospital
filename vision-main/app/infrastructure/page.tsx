'use client';

import { useEffect, useState } from 'react';
import { Building2, Bed, AlertCircle, RefreshCw } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { api } from '@/lib/api';
import { type InfrastructureData } from '@/types/healthcare';
import { motion } from 'framer-motion';

export default function Infrastructure() {
  const [infrastructure, setInfrastructure] = useState<InfrastructureData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadInfrastructure = async () => {
    try {
      setRefreshing(true);
      const data = await api.getInfrastructure();
      setInfrastructure(data);
    } catch (error) {
      console.error('Failed to load infrastructure data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadInfrastructure();
    const interval = setInterval(loadInfrastructure, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Building2 className="h-12 w-12 text-primary mx-auto" />
            </div>
            <p className="text-muted-foreground">Loading infrastructure data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!infrastructure) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <p className="text-muted-foreground">Failed to load infrastructure data</p>
        </div>
      </AppLayout>
    );
  }

  const icuPercent = (infrastructure.icu_beds / infrastructure.total_beds) * 100;
  const emergencyPercent = (infrastructure.emergency_beds / infrastructure.total_beds) * 100;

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
                <Building2 className="h-6 w-6 text-primary" />
                Infrastructure Management
              </h1>
              <p className="text-sm text-muted-foreground">Hospital capacity and infrastructure overview</p>
            </div>
            <Button
              onClick={loadInfrastructure}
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
        {/* Emergency Alert */}
        {infrastructure.emergency_load_flag && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="bg-red-50 border-red-300">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">Emergency Load Alert</h3>
                    <p className="text-sm text-red-800">
                      Hospital is experiencing emergency load conditions. Additional resources may be required.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Total Capacity Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-br from-blue-50 to-teal-50">
            <CardHeader>
              <CardTitle className="text-2xl">Total Hospital Capacity</CardTitle>
              <CardDescription>Overall bed capacity across all departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-6xl font-bold text-primary">{infrastructure.total_beds}</div>
                  <div className="text-lg text-muted-foreground mt-2">Total Beds</div>
                </div>
                <div className="p-6 bg-white rounded-full">
                  <Bed className="h-16 w-16 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Capacity Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* ICU Capacity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle>ICU Capacity</CardTitle>
                <CardDescription>Intensive Care Unit beds</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-foreground">{infrastructure.icu_beds}</div>
                    <div className="text-sm text-muted-foreground mt-2">ICU Beds</div>
                    <Badge variant="outline" className="mt-3">
                      {icuPercent.toFixed(1)}% of total capacity
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">ICU / Total</span>
                      <span className="font-semibold">{infrastructure.icu_beds} / {infrastructure.total_beds}</span>
                    </div>
                    <Progress value={icuPercent} className="h-3" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-2xl font-bold text-blue-700">{infrastructure.icu_beds}</div>
                      <div className="text-xs text-blue-600 mt-1">ICU Beds</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-gray-700">{infrastructure.total_beds - infrastructure.icu_beds}</div>
                      <div className="text-xs text-gray-600 mt-1">General Beds</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Emergency Capacity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Emergency Capacity</CardTitle>
                <CardDescription>Emergency department beds</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-foreground">{infrastructure.emergency_beds}</div>
                    <div className="text-sm text-muted-foreground mt-2">Emergency Beds</div>
                    <Badge
                      variant="outline"
                      className={`mt-3 ${
                        infrastructure.emergency_load_flag
                          ? 'bg-red-100 text-red-700 border-red-200'
                          : 'bg-green-100 text-green-700 border-green-200'
                      }`}
                    >
                      {infrastructure.emergency_load_flag ? 'High Load' : 'Normal Load'}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Emergency / Total</span>
                      <span className="font-semibold">{infrastructure.emergency_beds} / {infrastructure.total_beds}</span>
                    </div>
                    <Progress value={emergencyPercent} className="h-3" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center p-3 bg-teal-50 rounded-lg border border-teal-200">
                      <div className="text-2xl font-bold text-teal-700">{infrastructure.emergency_beds}</div>
                      <div className="text-xs text-teal-600 mt-1">Emergency Beds</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-gray-700">
                        {infrastructure.total_beds - infrastructure.emergency_beds}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">Other Beds</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Capacity Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Capacity Distribution</CardTitle>
              <CardDescription>Breakdown of bed allocation across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="font-medium">ICU Beds</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{infrastructure.icu_beds}</div>
                    <div className="text-xs text-muted-foreground">{icuPercent.toFixed(1)}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                    <span className="font-medium">Emergency Beds</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{infrastructure.emergency_beds}</div>
                    <div className="text-xs text-muted-foreground">{emergencyPercent.toFixed(1)}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                    <span className="font-medium">General Beds</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">
                      {infrastructure.total_beds - infrastructure.icu_beds - infrastructure.emergency_beds}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {((infrastructure.total_beds - infrastructure.icu_beds - infrastructure.emergency_beds) / infrastructure.total_beds * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="space-y-2 text-sm text-foreground">
                <p>
                  <strong>Note:</strong> This module focuses on capacity management and does not handle detailed equipment tracking.
                </p>
                <p>
                  Infrastructure data is used to calculate overall hospital capacity and contributes to the stress index assessment.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-center text-xs text-muted-foreground"
        >
          <p>Last updated: {infrastructure.last_updated ? new Date(infrastructure.last_updated).toLocaleString() : 'Just now'}</p>
        </motion.div>
      </main>
    </div>
    </AppLayout>
  );
}
