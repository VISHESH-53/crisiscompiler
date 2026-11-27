import datetime
import json
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True, nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    role = Column(String(50), default="planner")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    projects = relationship("Project", back_populates="owner")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="projects")
    emergency_plans = relationship("EmergencyPlan", back_populates="project", cascade="all, delete-orphan")


class EmergencyPlan(Base):
    __tablename__ = "emergency_plans"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=True)
    file_path = Column(String(500), nullable=True)
    file_size_kb = Column(Float, default=0.0)
    status = Column(String(50), default="uploaded") # uploaded, extracting, compiled, error
    raw_text = Column(Text, nullable=True)
    extracted_data = Column(JSON, nullable=True)
    compilation_metadata = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    compiled_at = Column(DateTime, nullable=True)

    project = relationship("Project", back_populates="emergency_plans")
    nodes = relationship("InfrastructureNode", back_populates="plan", cascade="all, delete-orphan")
    edges = relationship("InfrastructureEdge", back_populates="plan", cascade="all, delete-orphan")
    simulation_runs = relationship("SimulationRun", back_populates="plan", cascade="all, delete-orphan")
    reports = relationship("GeneratedReport", back_populates="plan", cascade="all, delete-orphan")


class InfrastructureNode(Base):
    __tablename__ = "infrastructure_nodes"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("emergency_plans.id"), nullable=False)
    node_id = Column(String(100), index=True, nullable=False)
    name = Column(String(255), nullable=False)
    type = Column(String(100), nullable=False) # hospital, shelter, bridge, road, control_center, power_station, communication_tower, ambulance_station, evacuation_point
    status = Column(String(50), default="operational") # operational, warning, failed, critical
    capacity = Column(Integer, default=0)
    current_load = Column(Integer, default=0)
    coordinates_json = Column(JSON, nullable=True) # {x: ..., y: ...}
    details = Column(JSON, nullable=True)

    plan = relationship("EmergencyPlan", back_populates="nodes")


class InfrastructureEdge(Base):
    __tablename__ = "infrastructure_edges"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("emergency_plans.id"), nullable=False)
    source = Column(String(100), nullable=False)
    target = Column(String(100), nullable=False)
    edge_type = Column(String(100), default="connection") # evacuation_path, casualty_transfer, dispatch_route, telecom_link, power_feed
    distance_km = Column(Float, default=1.0)
    bandwidth = Column(Float, default=100.0)
    weight = Column(Float, default=1.0)
    is_active = Column(Boolean, default=True)

    plan = relationship("EmergencyPlan", back_populates="edges")


class SimulationScenario(Base):
    __tablename__ = "simulation_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    disaster_type = Column(String(100), nullable=False) # Flood, Earthquake, Cyclone, Urban Fire, Power Grid Failure, Communication Network Failure, Custom
    description = Column(Text, nullable=True)
    parameters = Column(JSON, nullable=True)
    failure_injections = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("emergency_plans.id"), nullable=False)
    scenario_id = Column(String(100), nullable=True)
    disaster_type = Column(String(100), nullable=False)
    status = Column(String(50), default="pending") # pending, running, completed, failed
    total_evacuees = Column(Integer, default=1000)
    evacuated_count = Column(Integer, default=0)
    stranded_count = Column(Integer, default=0)
    hospital_intake = Column(Integer, default=0)
    hospital_unserved = Column(Integer, default=0)
    evacuation_time_min = Column(Float, default=0.0)
    comm_availability_pct = Column(Float, default=100.0)
    active_bottlenecks = Column(JSON, nullable=True)
    injected_failures = Column(JSON, nullable=True)
    summary_metrics = Column(JSON, nullable=True)
    time_series_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    plan = relationship("EmergencyPlan", back_populates="simulation_runs")
    events = relationship("SimulationEvent", back_populates="simulation_run", cascade="all, delete-orphan")
    diagnostics = relationship("CompilerDiagnostic", back_populates="simulation_run", cascade="all, delete-orphan")
    optimization_results = relationship("OptimizationResult", back_populates="simulation_run", cascade="all, delete-orphan")


class SimulationEvent(Base):
    __tablename__ = "simulation_events"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("simulation_runs.id"), nullable=False)
    timestamp_min = Column(Float, nullable=False)
    event_type = Column(String(100), nullable=False) # FAILURE_INJECTED, CAPACITY_EXCEEDED, CORRIDOR_BLOCKED, EVACUATION_UPDATE, DISPATCH
    message = Column(Text, nullable=False)
    severity = Column(String(50), default="INFO") # INFO, WARNING, ERROR, CRITICAL
    affected_nodes = Column(JSON, nullable=True)

    simulation_run = relationship("SimulationRun", back_populates="events")


class CompilerDiagnostic(Base):
    __tablename__ = "compiler_diagnostics"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("simulation_runs.id"), nullable=False)
    error_code = Column(String(50), nullable=False) # ERROR 001, ERROR 002, WARNING 004
    title = Column(String(255), nullable=False)
    severity = Column(String(50), nullable=False) # CRITICAL, HIGH, MEDIUM, LOW
    affected_infrastructure = Column(JSON, nullable=False)
    root_cause = Column(Text, nullable=False)
    impact = Column(Text, nullable=False)
    suggested_correction = Column(Text, nullable=False)
    auto_fix_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    simulation_run = relationship("SimulationRun", back_populates="diagnostics")


class OptimizationResult(Base):
    __tablename__ = "optimization_results"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("simulation_runs.id"), nullable=False)
    status = Column(String(50), default="optimal") # optimal, feasible, infeasible
    solver_name = Column(String(100), default="Google OR-Tools")
    rerouted_paths = Column(JSON, nullable=True)
    ambulance_reallocations = Column(JSON, nullable=True)
    shelter_reallocations = Column(JSON, nullable=True)
    communication_fallbacks = Column(JSON, nullable=True)
    comparison_table = Column(JSON, nullable=True)
    metrics_improvement = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    simulation_run = relationship("SimulationRun", back_populates="optimization_results")


class GeneratedReport(Base):
    __tablename__ = "generated_reports"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("emergency_plans.id"), nullable=False)
    run_id = Column(Integer, nullable=True)
    title = Column(String(255), nullable=False)
    pdf_path = Column(String(500), nullable=True)
    markdown_content = Column(Text, nullable=True)
    structured_json = Column(JSON, nullable=True)
    compilation_status = Column(String(50), default="COMPILED SUCCESSFULLY")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    plan = relationship("EmergencyPlan", back_populates="reports")
