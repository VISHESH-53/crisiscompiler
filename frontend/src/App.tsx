import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { PlanCompiler } from './pages/PlanCompiler';
import { InfrastructureGraph } from './pages/InfrastructureGraph';
import { DisasterSimulator } from './pages/DisasterSimulator';
import { ErrorAnalyzer } from './pages/ErrorAnalyzer';
import { OptimizationEngine } from './pages/OptimizationEngine';
import { CompiledPlans } from './pages/CompiledPlans';
import { SettingsPage } from './pages/SettingsPage';
import { api } from './services/api';
import { DashboardOverview } from './types';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [currentPlanId, setCurrentPlanId] = useState<number>(1);
  const [simulationRunId, setSimulationRunId] = useState<number | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardOverview | null>(null);
  const [simulationStatus, setSimulationStatus] = useState<string>('IDLE');
  const [isDemoRunning, setIsDemoRunning] = useState<boolean>(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const data = await api.getDashboardOverview();
      setDashboardData(data);
      if (data.current_plan_id) {
        setCurrentPlanId(data.current_plan_id);
      }
      if (data.latest_run_id) {
        setSimulationRunId(data.latest_run_id);
        setSimulationStatus('RESILIENT & COMPILED');
      }
    } catch (err) {
      console.error('Failed to load initial dashboard overview:', err);
    }
  };

  const handleRunLiveFloodDemo = async () => {
    setIsDemoRunning(true);
    try {
      const result = await api.runLiveFloodDemo();
      setCurrentPlanId(result.plan_id);
      setSimulationRunId(result.run_id);
      setSimulationStatus('RESILIENT & COMPILED');
      // Refresh dashboard
      await loadDashboardData();
      // Navigate to overview or compiled plans
      setCurrentPage('dashboard');
    } catch (err: any) {
      alert(`Live Flood Demo failed: ${err.message}`);
    } finally {
      setIsDemoRunning(false);
    }
  };

  const handlePlanCompiled = (planId: number) => {
    setCurrentPlanId(planId);
    setSimulationStatus('COMPILED');
    loadDashboardData();
  };

  const handleSimulationCompleted = (runId: number) => {
    setSimulationRunId(runId);
    setSimulationStatus('STRESS-TESTED (FAILURES INJECTED)');
    loadDashboardData();
  };

  const handlePlanOptimized = () => {
    setSimulationStatus('OPTIMIZED & COMPILED');
    loadDashboardData();
  };

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      projectName={dashboardData?.project_name || 'TECHFUSION IDEATHON 2026 — Urban Flood Preparedness'}
      simulationStatus={simulationStatus}
      onRunLiveDemo={handleRunLiveFloodDemo}
      isDemoRunning={isDemoRunning}
      onRefresh={loadDashboardData}
      vulnerabilityCount={dashboardData?.summary_cards?.identified_vulnerabilities || 4}
    >
      {currentPage === 'dashboard' && (
        <OverviewDashboard
          data={dashboardData}
          onNavigate={setCurrentPage}
          onRunLiveDemo={handleRunLiveFloodDemo}
          isDemoRunning={isDemoRunning}
        />
      )}

      {currentPage === 'compiler' && (
        <PlanCompiler
          onPlanCompiled={handlePlanCompiled}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'graph' && (
        <InfrastructureGraph
          planId={currentPlanId}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'simulator' && (
        <DisasterSimulator
          planId={currentPlanId}
          onSimulationCompleted={handleSimulationCompleted}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'diagnostics' && (
        <ErrorAnalyzer
          simulationRunId={simulationRunId}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'optimization' && (
        <OptimizationEngine
          simulationRunId={simulationRunId}
          onNavigate={setCurrentPage}
          onPlanOptimized={handlePlanOptimized}
        />
      )}

      {currentPage === 'plans' && (
        <CompiledPlans
          planId={currentPlanId}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'settings' && (
        <SettingsPage
          onRefreshData={loadDashboardData}
        />
      )}
    </Layout>
  );
};

export default App;
