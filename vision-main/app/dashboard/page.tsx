'use client';

import { useEffect, useState } from 'react';
import { Activity, Bed, Users, Droplet } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { MetricCard } from '@/components/healthcare/MetricCard';
import { StressIndicator } from '@/components/healthcare/StressIndicator';
import { ExplainabilityPanel } from '@/components/healthcare/ExplainabilityPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { type DashboardMetrics } from '@/types/healthcare';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const data = await api.getDashboardMetrics();
        setMetrics(data);
      } catch (error) {
        console.error('Failed to load dashboard metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
    // Refresh every 30 seconds
    const interval = setInterval(loadMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Activity className="h-12 w-12 text-primary mx-auto" />
            </div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!metrics) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <p className="text-muted-foreground">Failed to load metrics</p>
        </div>
      </AppLayout>
    );
  }

  const { bed_occupancy, staff, blood_availability, stress_index } = metrics;

  return (
    <AppLayout>
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-border py-4 px-6 sticky top-0 z-10 shadow-sm"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Healthcare Intelligence Platform</h1>
            <p className="text-sm text-muted-foreground">Real-time hospital operations dashboard</p>
          </div>
          <StressIndicator level={stress_index.level} size="lg" />
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Bed Occupancy"
            icon={Bed}
            value={`${bed_occupancy.occupied}/${bed_occupancy.total}`}
            subtitle={`${bed_occupancy.percent.toFixed(1)}% occupied`}
            delay={0.1}
          />
          <MetricCard
            title="Doctors Available"
            icon={Users}
            value={`${staff.doctors_available}/${staff.doctors_total}`}
            subtitle={`${((staff.doctors_available / staff.doctors_total) * 100).toFixed(0)}% availability`}
            delay={0.2}
          />
          <MetricCard
            title="Nurses Available"
            icon={Users}
            value={`${staff.nurses_available}/${staff.nurses_total}`}
            subtitle={`${((staff.nurses_available / staff.nurses_total) * 100).toFixed(0)}% availability`}
            delay={0.3}
          />
          <MetricCard
            title="Blood Requests"
            icon={Droplet}
            value={blood_availability.active_requests}
            subtitle={`${blood_availability.pending_fulfillment} pending fulfillment`}
            delay={0.4}
          />
        </div>

        {/* Stress Index Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="mb-8"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Hospital Stress Index
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current Status:</span>
                  <StressIndicator level={stress_index.level} size="md" />
                </div>

                <div className="space-y-3 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Bed Occupancy</span>
                    <span className="font-semibold">{stress_index.contributing_factors.bed_occupancy_percent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${stress_index.contributing_factors.bed_occupancy_percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Staff Availability</span>
                    <span className="font-semibold">{stress_index.contributing_factors.staff_availability_percent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full transition-all"
                      style={{ width: `${stress_index.contributing_factors.staff_availability_percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Active Blood Requests</span>
                    <span className="font-semibold">{stress_index.contributing_factors.active_blood_requests}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Explainability */}
        <ExplainabilityPanel
          explanation={stress_index.explanation}
          title="AI Decision Support"
        />

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center text-xs text-muted-foreground"
        >
          <p>Last updated: {new Date(stress_index.last_updated).toLocaleString()}</p>
          <p className="mt-1">
            Data powered by Azure AI Services | Real-time monitoring via Azure IoT Hub
          </p>
        </motion.div>
      </main>
    </div>
    </AppLayout>
  );
}
