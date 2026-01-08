'use client';

import { useEffect, useState } from 'react';
import { Bed, RefreshCw, Filter } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { BedCard } from '@/components/healthcare/BedCard';
import { RealTimeBedDetector } from '@/components/healthcare/RealTimeBedDetector';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { type BedData, type BedStatus } from '@/types/healthcare';
import { motion } from 'framer-motion';

export default function BedManagement() {
  const [beds, setBeds] = useState<BedData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<BedStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const loadBeds = async () => {
    try {
      setRefreshing(true);
      const data = await api.getBeds();
      setBeds(data);
    } catch (error) {
      console.error('Failed to load beds:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBeds();
    // Auto-refresh every 15 seconds
    const interval = setInterval(loadBeds, 15000);
    return () => clearInterval(interval);
  }, []);

  const filteredBeds = filter === 'ALL' ? beds : beds.filter(bed => bed.status === filter);
  const occupiedCount = beds.filter(bed => bed.status === 'OCCUPIED').length;
  const freeCount = beds.filter(bed => bed.status === 'FREE').length;
  const lowConfidenceCount = beds.filter(bed => bed.confidence < 0.85).length;

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Bed className="h-12 w-12 text-primary mx-auto" />
            </div>
            <p className="text-muted-foreground">Loading bed status...</p>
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
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Bed className="h-6 w-6 text-primary" />
                Bed Management
              </h1>
              <p className="text-sm text-muted-foreground">AI-powered real-time bed occupancy monitoring</p>
            </div>
            <Button
              onClick={loadBeds}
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
        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Occupancy Summary</CardTitle>
              <CardDescription>
                Real-time bed status detected by Azure AI Vision
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold text-foreground">{beds.length}</div>
                  <div className="text-sm text-muted-foreground mt-1">Total Beds</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-3xl font-bold text-blue-700">{occupiedCount}</div>
                  <div className="text-sm text-blue-600 mt-1">Occupied</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-3xl font-bold text-green-700">{freeCount}</div>
                  <div className="text-sm text-green-600 mt-1">Available</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-3xl font-bold text-yellow-700">{lowConfidenceCount}</div>
                  <div className="text-sm text-yellow-600 mt-1">Low Confidence</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Filter:</span>
            <Button
              variant={filter === 'ALL' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('ALL')}
            >
              All ({beds.length})
            </Button>
            <Button
              variant={filter === 'OCCUPIED' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('OCCUPIED')}
            >
              Occupied ({occupiedCount})
            </Button>
            <Button
              variant={filter === 'FREE' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('FREE')}
            >
              Free ({freeCount})
            </Button>
          </div>
        </motion.div>

        {/* Bed Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {filteredBeds.map((bed, index) => (
            <BedCard key={bed.bed_id} bed={bed} delay={0.05 * index} />
          ))}
        </div>

        {/* Real-time Bed Detection */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <RealTimeBedDetector />
        </motion.div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="bg-white text-xs">AI</Badge>
                <div className="flex-1">
                  <p className="text-sm text-foreground leading-relaxed">
                    <strong>How it works:</strong> Bed occupancy is automatically detected using AI Vision
                    analyzing real-time camera feeds and uploaded images. The confidence score indicates the AI model's certainty.
                    Beds with yellow borders have confidence below 85% and may require manual verification.
                  </p>
                </div>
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
          <p>Powered by Azure AI Vision | Updates every 15 seconds</p>
        </motion.div>
      </main>
    </div>
    </AppLayout>
  );
}
