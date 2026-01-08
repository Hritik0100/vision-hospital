import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { type BedData } from '@/types/healthcare';
import { Bed, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface BedCardProps {
  bed: BedData;
  delay?: number;
}

export function BedCard({ bed, delay = 0 }: BedCardProps) {
  const isOccupied = bed.status === 'OCCUPIED';
  const lowConfidence = bed.confidence < 0.85;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Card
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                isOccupied ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'
              } ${lowConfidence ? 'border-2 border-yellow-400' : ''}`}
            >
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 w-full justify-between">
                  <span className="font-semibold text-sm">{bed.bed_id}</span>
                  {lowConfidence && <AlertTriangle size={14} className="text-yellow-600" />}
                </div>
                <Bed className={`h-8 w-8 ${isOccupied ? 'text-blue-600' : 'text-green-600'}`} />
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    isOccupied
                      ? 'bg-blue-100 text-blue-700 border-blue-300'
                      : 'bg-green-100 text-green-700 border-green-300'
                  }`}
                >
                  {isOccupied ? 'Occupied' : 'Free'}
                </Badge>
                <div className="text-xs text-muted-foreground">
                  {(bed.confidence * 100).toFixed(0)}% conf.
                </div>
              </div>
            </Card>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs">
            <div className="space-y-1">
              <p className="font-semibold">Bed {bed.bed_id}</p>
              <p className="text-xs">
                <strong>Status:</strong> {isOccupied ? 'Occupied' : 'Free'}
              </p>
              <p className="text-xs">
                <strong>Confidence:</strong> {(bed.confidence * 100).toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Confidence indicates how sure the AI model is about occupancy based on computer vision analysis.
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </motion.div>
  );
}
