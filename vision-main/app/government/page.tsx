'use client';

import { useEffect, useState } from 'react';
import { Building2, MapPin, Activity } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StressIndicator } from '@/components/healthcare/StressIndicator';
import { api } from '@/lib/api';
import { type HospitalSummary } from '@/types/healthcare';
import { motion } from 'framer-motion';

export default function Government() {
  const [hospitals, setHospitals] = useState<HospitalSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>('ALL');

  const loadHospitals = async () => {
    try {
      const data = await api.getHospitals();
      setHospitals(data);
    } catch (error) {
      console.error('Failed to load hospitals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
    const interval = setInterval(loadHospitals, 30000);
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
            <p className="text-muted-foreground">Loading hospital data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const cities = ['ALL', ...Array.from(new Set(hospitals.map(h => h.city)))];
  const filteredHospitals = selectedCity === 'ALL'
    ? hospitals
    : hospitals.filter(h => h.city === selectedCity);

  const criticalCount = filteredHospitals.filter(h => h.stress_level === 'CRITICAL').length;
  const highCount = filteredHospitals.filter(h => h.stress_level === 'HIGH').length;
  const normalCount = filteredHospitals.filter(h => h.stress_level === 'NORMAL').length;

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
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              Government Health Authority Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">State-wide hospital monitoring and resource allocation</p>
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
              <CardTitle className="text-base">Total Hospitals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-foreground">{filteredHospitals.length}</div>
              <p className="text-sm text-muted-foreground mt-1">Being monitored</p>
            </CardContent>
          </Card>
          <Card className="bg-red-50 border-red-200">
            <CardHeader>
              <CardTitle className="text-base text-red-900">Critical</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-red-700">{criticalCount}</div>
              <p className="text-sm text-red-600 mt-1">Require immediate attention</p>
            </CardContent>
          </Card>
          <Card className="bg-yellow-50 border-yellow-200">
            <CardHeader>
              <CardTitle className="text-base text-yellow-900">High Load</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-yellow-700">{highCount}</div>
              <p className="text-sm text-yellow-600 mt-1">Monitor closely</p>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-base text-green-900">Normal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-700">{normalCount}</div>
              <p className="text-sm text-green-600 mt-1">Operating normally</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* City Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Filter by City
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {cities.map(city => (
                  <Badge
                    key={city}
                    variant={selectedCity === city ? 'default' : 'outline'}
                    className="cursor-pointer px-3 py-1.5"
                    onClick={() => setSelectedCity(city)}
                  >
                    {city}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Hospital List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Hospital Status Overview</CardTitle>
              <CardDescription>Real-time stress levels and capacity across all facilities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredHospitals.map((hospital, index) => (
                  <motion.div
                    key={hospital.hospital_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * index }}
                    className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-foreground">{hospital.hospital_name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <MapPin size={14} />
                              <span>{hospital.city}, {hospital.state}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 mt-3 ml-14">
                          <div className="flex items-center gap-2">
                            <Activity size={14} className="text-muted-foreground" />
                            <span className="text-sm">
                              <span className="font-medium">{hospital.bed_occupancy_percent.toFixed(0)}%</span>
                              <span className="text-muted-foreground ml-1">occupancy</span>
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Updated: {new Date(hospital.last_updated).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <StressIndicator level={hospital.stress_level} size="md" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="space-y-2 text-sm text-foreground">
                <p className="font-semibold">Government Authority Features</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Real-time monitoring of all hospitals in the state</li>
                  <li>AI-powered stress level assessment for rapid resource allocation</li>
                  <li>Quick identification of facilities requiring immediate support</li>
                  <li>Map integration ready for geographical visualization</li>
                </ul>
                <p className="text-xs text-muted-foreground mt-3">
                  Data aggregated from Azure IoT Hub | Analytics powered by Azure ML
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
          <p>Authorized Government Dashboard | Data updates every 30 seconds</p>
        </motion.div>
      </main>
    </div>
    </AppLayout>
  );
}
