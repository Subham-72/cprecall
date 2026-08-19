import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';
import MobileDrawer from './MobileDrawer';
import { useApi } from '../../hooks/useApi';
import api from '../../services/api';

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: dashboardData } = useApi(api.getDashboard, [], true);

  const dueCount = dashboardData?.todaysRevision?.length || dashboardData?.todaysRecallRecommendations?.length || 0;

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex flex-col">
      {/* Desktop Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onNavigate={() => setMobileOpen(false)}
      />

      {/* Mobile Drawer */}
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-200 ${
        collapsed ? 'lg:ml-[70px]' : 'lg:ml-[250px]'
      }`}>
        <TopHeader
          onMobileMenuToggle={() => setMobileOpen(true)}
          dueCount={dueCount}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-[fadeIn_0.2s_ease-out]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
