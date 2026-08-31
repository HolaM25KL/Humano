"""
Social Mobility Environment Module.

Orchestrates multi-agent ABM simulations of 1,000+ Human Digital Twins across
a 40+ year lifecycle, tracking macroeconomic cycles, segmented labor markets,
educational quotas, and welfare policies.
"""

import numpy as np
from typing import Dict, List, Any, Optional
from social_mobility_simulator.src.agents.human_digital_twin import HumanDigitalTwin
from social_mobility_simulator.src.agents.capital_modules import CapitalDynamicsEngine
from social_mobility_simulator.src.agents.decision_engine_rl import LifeCycleRLDecisionEngine


class SocialMobilityEnvironment:
    """
    Simulation Environment for Intergenerational Mobility and Policy Experiments.
    """

    def __init__(
        self,
        num_agents: int = 1000,
        country_code: str = "south_africa",
        seed: int = 42,
        policy_config: Optional[Dict[str, Any]] = None,
    ):
        self.num_agents = num_agents
        self.country_code = country_code
        self.rng = np.random.RandomState(seed)
        self.current_year = 0
        self.current_calendar_year = 1990

        # Policy configuration defaults
        self.policy = {
            "education_access_expansion": 0.0,  # e.g., +0.30
            "institutional_quality_boost": 0.0,
            "inheritance_tax_rate": 0.0,  # e.g., 0.20 on >90th percentile
            "early_childhood_universal": False,
            "early_childhood_effect": 0.0,
            "segregation_reduction": 0.0,  # e.g., 0.50 reduction
            "affirmative_action_quota": 0.0,
            "conditional_cash_transfers": True,
        }
        if policy_config:
            self.policy.update(policy_config)

        # Macroeconomic state variables
        self.macro_state = {
            "gdp_growth": 0.025,
            "inflation_rate": 0.045,
            "unemployment_rate": 0.24 if country_code == "south_africa" else (0.12 if country_code == "brazil" else 0.08),
            "macro_wage_index": 1.0,
            "public_education_budget": 1000000.0,
        }

        self.decision_engine = LifeCycleRLDecisionEngine()
        self.agents: List[HumanDigitalTwin] = []
        self._initialize_population()

    def _initialize_population(self):
        """Initializes N calibrated Human Digital Twins based on country empirical moments."""
        seg_index = 0.72 if self.country_code == "south_africa" else (0.61 if self.country_code == "brazil" else 0.68)
        if self.policy["segregation_reduction"] > 0:
            seg_index *= (1.0 - self.policy["segregation_reduction"])

        for i in range(self.num_agents):
            # Calibrated parental quintile distribution
            q_probs = [0.20, 0.20, 0.20, 0.20, 0.20]
            origin_quintile = int(self.rng.choice([1, 2, 3, 4, 5], p=q_probs))

            # Parental wealth distribution (log-normal with high inequality)
            mean_log_w = 7.5 + origin_quintile * 1.2
            parental_wealth = float(np.exp(self.rng.normal(mean_log_w, 0.8)))

            minority = bool(self.rng.rand() < 0.35)

            agent = HumanDigitalTwin(
                agent_id=f"HDT_{i:04d}",
                generation=1,
                initial_age=0,
                origin_quintile=origin_quintile,
                origin_parental_wealth=parental_wealth,
                segregation_index=seg_index,
                ethnic_minority=minority,
            )

            # Apply early childhood policy if active
            if self.policy["early_childhood_universal"] or self.policy["early_childhood_effect"] > 0:
                boost = 12.0 * (1.0 + self.policy["early_childhood_effect"])
                agent.cognitive.crystallized_ability += boost
                agent.cognitive.nutrition_health_endowment = 0.92
                agent.cognitive.early_stimulation_index = 0.90
                agent.psychological.resilience_grit = min(0.95, agent.psychological.resilience_grit + 0.15)

            self.agents.append(agent)

    def step(self):
        """Advances simulation by 1 chronological year."""
        self.current_year += 1
        self.current_calendar_year += 1

        # Macro shock dynamics (Markov business cycle)
        growth_shock = float(self.rng.normal(0.02, 0.025))
        self.macro_state["gdp_growth"] = growth_shock
        self.macro_state["unemployment_rate"] = float(np.clip(
            self.macro_state["unemployment_rate"] - 0.4 * (growth_shock - 0.02),
            0.04, 0.45
        ))
        self.macro_state["macro_wage_index"] *= (1.0 + growth_shock * 0.8)

        # Tax revenues pool from inheritance tax if active
        if self.policy["inheritance_tax_rate"] > 0:
            # Reinvest tax revenue into public education quality
            self.macro_state["public_education_budget"] += 50000.0

        for agent in self.agents:
            if not agent.is_alive:
                continue

            agent.age += 1
            state_vec = agent.get_state_vector(self.macro_state)

            # Decision Engine selects action
            action_idx, action_name = self.decision_engine.select_action(
                state_vec,
                agent_age=agent.age,
                parental_wealth=agent.structural.origin_parental_wealth,
                risk_aversion=agent.psychological.risk_aversion_crra,
            )

            # Execute Life Cycle Stage Transitions
            self._process_agent_mechanics(agent, action_name)
            agent.record_history(self.macro_state, action_name)

    def _process_agent_mechanics(self, agent: HumanDigitalTwin, action: str):
        """Executes educational accumulation, labor search, and wage determination."""
        # 1. Schooling Phase (Ages 6 to 24)
        if 6 <= agent.age <= 18:
            agent.human.years_of_schooling += 1.0
            health_shock = float(self.rng.exponential(0.03))
            agent.cognitive.crystallized_ability = CapitalDynamicsEngine.evolve_cognitive_capital(
                current_iq=agent.cognitive.crystallized_ability,
                nutrition_index=agent.cognitive.nutrition_health_endowment,
                early_stimulation=agent.cognitive.early_stimulation_index,
                school_quality=agent.human.institutional_quality_index + self.policy["institutional_quality_boost"],
                parental_education=8.0 + agent.structural.origin_parental_income_quintile * 2.0,
                age=agent.age,
                health_shock=health_shock,
            )
            if agent.age == 18:
                agent.human.highest_degree = "Secondary"

        # Higher Education Phase (Ages 18 to 24)
        elif 19 <= agent.age <= 24:
            if action == "INVEST_EDUCATION_TERTIARY":
                # Check quota / admission feasibility
                iq_threshold = 105.0 - self.policy["education_access_expansion"] * 25.0
                wealth_needed = 8000.0 * (1.0 - self.policy["education_access_expansion"])
                can_attend = (agent.cognitive.crystallized_ability >= iq_threshold) or (agent.structural.origin_parental_wealth >= wealth_needed)
                if can_attend:
                    agent.human.years_of_schooling += 1.0
                    agent.human.highest_degree = "Tertiary"
                    agent.human.institutional_quality_index = min(0.98, agent.human.institutional_quality_index + 0.1)
                    agent.social.weak_ties_count += 3

        # 2. Labor Market Phase (Ages 18 to 65)
        if agent.age >= 18:
            agent.human.labor_market_experience += 1.0

            if action == "EXPAND_WEAK_TIES_NETWORKING":
                agent.social.weak_ties_count += int(self.rng.poisson(3))
                agent.social.mentorship_quality = min(0.95, agent.social.mentorship_quality + 0.05)

            if action == "MIGRATE_SPATIAL_HIGH_OPPORTUNITY":
                # Spatial desegregation move
                agent.structural.residential_segregation_index = max(0.2, agent.structural.residential_segregation_index - 0.25)
                agent.structural.neighborhood_quality = min(0.90, agent.structural.neighborhood_quality + 0.2)
                agent.structural.spatial_transit_friction = max(0.2, agent.structural.spatial_transit_friction - 0.3)

            # Determine Employment & Wage
            unemployment_risk = self.macro_state["unemployment_rate"] * (1.0 - agent.human.years_of_schooling / 25.0)
            if self.rng.rand() < unemployment_risk:
                agent.employment_status = "Unemployed"
                agent.current_wage = 800.0 if self.policy["conditional_cash_transfers"] else 0.0
            else:
                agent.current_wage = CapitalDynamicsEngine.compute_mincerian_wage(
                    years_schooling=agent.human.years_of_schooling,
                    institutional_quality=agent.human.institutional_quality_index,
                    experience=agent.human.labor_market_experience,
                    cognitive_iq=agent.cognitive.crystallized_ability,
                    weak_ties_count=agent.social.weak_ties_count,
                    mentorship_quality=agent.social.mentorship_quality,
                    neighborhood_quality=agent.structural.neighborhood_quality,
                    segregation_index=agent.structural.residential_segregation_index,
                    gender=agent.gender,
                    ethnic_minority=agent.ethnic_minority,
                    macro_wage_index=self.macro_state["macro_wage_index"],
                )
                if agent.human.highest_degree == "Tertiary" and agent.current_wage > 35000.0:
                    agent.employment_status = "FormalHigh"
                elif agent.current_wage > 15000.0:
                    agent.employment_status = "FormalLow"
                else:
                    agent.employment_status = "Informal"

            # Wealth accumulation equation
            savings_rate = 0.15 + 0.05 * (agent.structural.origin_parental_income_quintile)
            consumption = agent.current_wage * (1.0 - savings_rate)
            agent.cumulative_wealth = agent.cumulative_wealth * 1.035 + agent.current_wage * savings_rate
            agent.social_status_score = float(np.clip(
                (agent.current_wage / 1500.0) * 0.5 + agent.human.years_of_schooling * 2.5 + agent.social.weak_ties_count * 0.8,
                5.0, 100.0
            ))

    def run_full_simulation(self, total_years: int = 40):
        """Runs the simulation for 40 chronological life-cycle years."""
        for _ in range(total_years):
            self.step()
