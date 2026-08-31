"""
Unit and Integration Test Suite for Social Mobility Simulator.
"""

import pytest
import numpy as np
from social_mobility_simulator.src.agents.human_digital_twin import HumanDigitalTwin
from social_mobility_simulator.src.agents.capital_modules import CapitalDynamicsEngine
from social_mobility_simulator.src.environment.social_mobility_env import SocialMobilityEnvironment
from social_mobility_simulator.src.metrics.mobility_metrics import MobilityMetricsEngine
from social_mobility_simulator.src.calibration.validation import StylizedFactsValidator


def test_hdt_initialization():
    agent = HumanDigitalTwin(agent_id="TEST_01", origin_quintile=1)
    assert agent.age == 0
    assert agent.cognitive.baseline_score > 0
    assert agent.structural.origin_parental_income_quintile == 1
    assert len(agent.get_state_vector({"unemployment_rate": 0.1})) == 16


def test_mincerian_wage_calculation():
    wage = CapitalDynamicsEngine.compute_mincerian_wage(
        years_schooling=16.0,
        institutional_quality=0.8,
        experience=10.0,
        cognitive_iq=115.0,
        weak_ties_count=10,
        mentorship_quality=0.7,
        neighborhood_quality=0.8,
        segregation_index=0.3,
        gender="Male",
        ethnic_minority=False,
    )
    assert wage > 5000.0


def test_environment_step_and_simulation():
    env = SocialMobilityEnvironment(num_agents=50, country_code="south_africa", seed=123)
    assert len(env.agents) == 50
    env.step()
    assert env.current_year == 1
    assert env.agents[0].age == 1


def test_metrics_and_ige():
    parent_inc = np.array([1000, 3000, 8000, 20000, 50000])
    child_inc = np.array([1500, 4000, 7500, 18000, 45000])
    ige = MobilityMetricsEngine.compute_ige(parent_inc, child_inc)
    assert 0.0 < ige < 1.0


def test_stylized_facts_validation():
    results = StylizedFactsValidator.validate_all_facts({})
    assert results["validation_passed"] is True
    assert results["passed_tests"] == 5
