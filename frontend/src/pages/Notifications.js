import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import axiosInstance from '@/lib/axios';
import { formatDate } from '@/lib/utils';
import { Bell, Calendar, Warning, Info } from '@phosphor-icons/react';
import { motion } from 'framer-motion';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try { const { data } = await axiosInstance.get('/notifications'); setNotifications(data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const iconFor = (type) => {
    if (type === 'FD Maturity') return { icon: Calendar, color: '#3B82F6' };
    if (type === 'Insurance Renewal') return { icon: Warning, color: '#F43F5E' };
    if (type === 'SIP') return { icon: Info, color: '#FBBF24' };
    return { icon: Bell, color: '#9CA3AF' };
  };

  if (loading) return <Layout><div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FBBF24]"></div></div></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white" style={{ fontFamily: 'Outfit' }}>Notifications</h1>
          <p className="text-[#9CA3AF] mt-2">Upcoming reminders and alerts</p>
        </div>

        <Card className="bg-[#0C1310] border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/10 flex items-center justify-center"><Bell size={24} weight="duotone" className="text-[#FBBF24]" /></div>
            <div>
              <p className="text-2xl font-light text-white" style={{ fontFamily: 'Outfit' }}>{notifications.length} Active Alerts</p>
              <p className="text-[#9CA3AF] text-sm">Next 30 days</p>
            </div>
          </div>

          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell size={48} weight="duotone" className="text-[#6B7280] mx-auto mb-3" />
                <p className="text-[#9CA3AF]">All clear! No pending notifications.</p>
                <p className="text-[#6B7280] text-sm mt-1">Add SIPs, FDs, or Insurance policies to get reminders</p>
              </div>
            ) : (
              notifications.map((n, i) => {
                const { icon: Icon, color } = iconFor(n.type);
                return (
                  <motion.div key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-start gap-4 p-4 bg-[#060908]/40 rounded-xl hover:bg-[#060908]/60 transition-colors" data-testid={`notification-item-${i}`}>
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}><Icon size={20} weight="duotone" style={{ color }} /></div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-white font-medium">{n.title}</p>
                          <p className="text-[#9CA3AF] text-sm mt-1">{n.description}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded uppercase tracking-wider ${n.priority === 'high' ? 'bg-[#F43F5E]/10 text-[#F43F5E]' : 'bg-[#FBBF24]/10 text-[#FBBF24]'}`}>{n.priority}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs text-[#6B7280]">
                        <span>{n.type}</span>
                        <span>•</span>
                        <span>{formatDate(n.date)}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Notifications;
