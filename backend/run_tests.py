import sys
import unittest
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).parent))

from tests.test_graph import test_graph_builder_and_analyzer
from tests.test_simulation import test_simpy_simulation_engine
from tests.test_optimization import test_ortools_optimization

print("Running test_graph_builder_and_analyzer...")
test_graph_builder_and_analyzer()
print("✓ Graph builder & NetworkX analyzer passed.")

print("Running test_simpy_simulation_engine...")
test_simpy_simulation_engine()
print("✓ SimPy simulation engine passed.")

print("Running test_ortools_optimization...")
test_ortools_optimization()
print("✓ Google OR-Tools optimization passed.")

print("\n===============================")
print("ALL BACKEND UNIT TESTS PASSED!")
print("===============================")
