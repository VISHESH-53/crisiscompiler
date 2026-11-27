import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  projectName?: string;
  simulationStatus?: string;
  onRunLiveDemo: () => Promise<void>;
  isDemoRunning: boolean;
  onRefresh?: () => void;
  vulnerabilityCount?: number;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  currentPage,
  onNavigate,
  projectName,
  simulationStatus,
  onRunLiveDemo,
  isDemoRunning,
  onRefresh,
  vulnerabilityCount
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-brand-bg text-brand-text overflow-hidden font-sans">
      {/* Sidebar */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        vulnerabilityCount={vulnerabilityCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNav
          projectName={projectName}
          simulationStatus={simulationStatus}
          onRunLiveDemo={onRunLiveDemo}
          isDemoRunning={isDemoRunning}
          onRefresh={onRefresh}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};
