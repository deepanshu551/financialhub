import React from 'react';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { TrendUp, TrendDown } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

const MetricCard = ({ title, value, change, changeType, icon: Icon, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card
        data-testid={`metric-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
        className="bg-[#0C1310] border-white/5 p-6 rounded-2xl hover:border-white/10 hover:-translate-y-1 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(251,191,36,0.05)]"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-[#9CA3AF] text-xs uppercase tracking-[0.2em] font-bold mb-2">
              {title}
            </p>
            <p className="text-3xl font-light tracking-tight text-white tabular-nums" style={{fontFamily: 'Outfit'}}>
              {typeof value === 'number' ? formatCurrency(value) : value}
            </p>
          </div>
          {Icon && (
            <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/10 flex items-center justify-center">
              <Icon size={24} weight="duotone" className="text-[#FBBF24]" />
            </div>
          )}
        </div>
        {change !== undefined && change !== null && (
          <div className="flex items-center gap-2">
            {changeType === 'positive' ? (
              <div className="flex items-center gap-1 text-[#10B981] text-sm">
                <TrendUp size={16} weight="bold" />
                <span className="font-medium tabular-nums">{change}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-[#F43F5E] text-sm">
                <TrendDown size={16} weight="bold" />
                <span className="font-medium tabular-nums">{change}%</span>
              </div>
            )}
            <span className="text-[#6B7280] text-sm">vs last month</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default MetricCard;
