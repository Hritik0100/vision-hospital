import { type StressLevel } from '@/types/healthcare';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Activity, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface StressIndicatorProps {
  level: StressLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const stressConfig = {
  NORMAL: {
    icon: CheckCircle,
    label: 'Normal',
    color: 'bg-green-100 text-green-700 border-green-200',
    iconColor: 'text-green-600',
  },
  HIGH: {
    icon: Activity,
    label: 'High Load',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    iconColor: 'text-yellow-600',
  },
  CRITICAL: {
    icon: AlertCircle,
    label: 'Critical',
    color: 'bg-red-100 text-red-700 border-red-200',
    iconColor: 'text-red-600',
  },
};

export function StressIndicator({ level, showLabel = true, size = 'md', className = '' }: StressIndicatorProps) {
  const config = stressConfig[level];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={className}
    >
      <Badge
        variant="outline"
        className={`${config.color} ${sizeClasses[size]} font-semibold border flex items-center gap-2 ${
          level === 'CRITICAL' ? 'animate-pulse' : ''
        }`}
      >
        <Icon size={iconSizes[size]} className={config.iconColor} />
        {showLabel && <span>{config.label}</span>}
      </Badge>
    </motion.div>
  );
}
