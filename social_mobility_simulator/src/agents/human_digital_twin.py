"""
Human Digital Twin (HDT) Module for Intergenerational Social Mobility Simulation.

This module defines the core HumanDigitalTwin agent class, encapsulating the five
foundational capital layers (Cognitive, Human, Social, Psychological, Structural)
and lifecycle mechanics across generations.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple, Any
import numpy as np
import uuid


@dataclass
class CognitiveCapital:
    """Represents cognitive endowments, reasoning abilities, and test score proxies."""
    baseline_score: float = 100.0  # Standardized mean 100, std 15
    current_fluid_intelligence: float = 100.0
    crystallized_ability: float = 100.0
    early_stimulation_index: float = 0.5  # 0.0 to 1.0
    nutrition_health_endowment: float = 0.5  # 0.0 to 1.0
    polygenic_score_proxy: float = 0.0  # Normalized z-score (-3 to 3)

    def decay_and_accumulate(self, education_investment: float, health_shock: float = 0.0):
        """Dynamic cognitive accumulation following Heckman's technology of skill formation."""
        self.crystallized_ability += (
            0.08 * education_investment * (self.current_fluid_intelligence / 100.0)
            - 0.02 * health_shock
        )
        self.crystallized_ability = max(40.0, min(180.0, self.crystallized_ability))


@dataclass
class HumanCapital:
    """Represents formal schooling, technical skills, and institutional prestige."""
    years_of_schooling: float = 0.0
    highest_degree: str = "None"  # None, Primary, Secondary, Vocational, Tertiary, EliteTertiary
    institutional_quality_index: float = 0.5  # 0.0 (underfunded public) to 1.0 (elite private)
    field_of_study: str = "General"  # STEM, Humanities, Business, Vocational, General
    technical_skills: float = 0.2
    non_technical_skills: float = 0.5
    labor_market_experience: float = 0.0  # in years


@dataclass
class SocialCapital:
    """Represents relational assets, mentoring ties, parental networks, and weak ties."""
    parental_network_prestige: float = 0.3  # Decile or rank
    weak_ties_count: int = 5  # Granovetter weak ties for job mobility
    strong_ties_density: float = 0.6  # Family and close neighborhood density
    mentorship_quality: float = 0.2  # Access to high-status mentors
    community_social_cohesion: float = 0.4
    network_id_connections: List[str] = field(default_factory=list)


@dataclass
class PsychologicalCapital:
    """Represents non-cognitive traits: self-efficacy, resilience, risk tolerance, time discount."""
    self_efficacy: float = 0.5  # Bandura self-efficacy (0 to 1)
    resilience_grit: float = 0.5  # Duckworth grit scale (0 to 1)
    risk_aversion_crra: float = 1.8  # Relative risk aversion coefficient (gamma)
    intertemporal_discount_factor: float = 0.95  # Beta discount (0.80 to 0.99)
    locus_of_control: float = 0.5  # Internal vs External locus


@dataclass
class StructuralContext:
    """Represents origin socioeconomic status, spatial friction, and welfare baseline."""
    origin_parental_income_quintile: int = 1  # 1 (Poorest 20%) to 5 (Richest 20%)
    origin_parental_wealth: float = 1000.0  # Currency units
    residential_segregation_index: float = 0.7  # 0.0 (integrated) to 1.0 (hyper-segregated)
    neighborhood_quality: float = 0.3  # Environmental amenity, safety, school funding
    welfare_transfer_access: float = 0.6  # Eligibility & uptake of state assistance
    spatial_transit_friction: float = 0.8  # Commute cost / spatial mismatch to employment centers
    gender: str = "Female"  # "Female" or "Male"
    ethnic_minority_flag: bool = False  # Caste / Race / Disadvantaged group indicator


class HumanDigitalTwin:
    """
    Human Digital Twin (HDT) agent for simulating multi-generational social mobility.

    Attributes:
        agent_id: Unique UUID string for tracking across simulation steps.
        generation: Generation index (0 = Parents, 1 = Offspring, 2 = Grandchildren).
        age: Current biological age of the agent (0 to 65+).
        cognitive: CognitiveCapital instance.
        human: HumanCapital instance.
        social: SocialCapital instance.
        psychological: PsychologicalCapital instance.
        structural: StructuralContext instance.
        current_wage: Current annualized labor market income.
        cumulative_wealth: Accumulated net worth / assets.
        employment_status: "Unemployed", "Informal", "FormalLow", "FormalHigh", "EliteManagement".
        life_trajectory: Historical time-series of state observations.
    """

    def __init__(
        self,
        agent_id: Optional[str] = None,
        generation: int = 1,
        initial_age: int = 0,
        gender: Optional[str] = None,
        origin_quintile: int = 1,
        origin_parental_wealth: float = 5000.0,
        segregation_index: float = 0.65,
        ethnic_minority: bool = False,
    ):
        self.agent_id = agent_id or str(uuid.uuid4())[:8]
        self.generation = generation
        self.age = initial_age
        self.is_alive = True

        # Initialize demographic attributes
        self.gender = gender or (np.random.choice(["Female", "Male"], p=[0.51, 0.49]))
        self.ethnic_minority = ethnic_minority

        # Layer 1: Cognitive Capital
        polygenic = float(np.random.normal(0, 1))
        early_stim = np.clip(0.3 + 0.12 * origin_quintile + np.random.normal(0, 0.1), 0.05, 0.95)
        initial_iq = float(np.clip(85.0 + 4.5 * origin_quintile + 3.0 * polygenic + np.random.normal(0, 8), 65, 145))
        self.cognitive = CognitiveCapital(
            baseline_score=initial_iq,
            current_fluid_intelligence=initial_iq,
            crystallized_ability=initial_iq,
            early_stimulation_index=early_stim,
            nutrition_health_endowment=np.clip(0.4 + 0.1 * origin_quintile, 0.1, 1.0),
            polygenic_score_proxy=polygenic,
        )

        # Layer 2: Human Capital
        self.human = HumanCapital(
            years_of_schooling=0.0,
            highest_degree="None",
            institutional_quality_index=np.clip(0.25 + 0.15 * origin_quintile, 0.1, 0.98),
            field_of_study="General",
            technical_skills=0.1,
            non_technical_skills=np.clip(0.3 + 0.1 * origin_quintile, 0.1, 0.9),
            labor_market_experience=0.0,
        )

        # Layer 3: Social Capital
        self.social = SocialCapital(
            parental_network_prestige=float(origin_quintile / 5.0),
            weak_ties_count=int(np.random.poisson(3 + origin_quintile * 2)),
            strong_ties_density=float(np.clip(0.7 - 0.05 * origin_quintile, 0.3, 0.95)),
            mentorship_quality=float(np.clip(0.15 * origin_quintile + np.random.normal(0, 0.08), 0.05, 0.95)),
            community_social_cohesion=float(np.clip(0.5 + np.random.normal(0, 0.1), 0.1, 0.9)),
        )

        # Layer 4: Psychological Capital
        resilience = float(np.clip(0.4 + np.random.beta(3, 2) * 0.4, 0.1, 0.98))
        discount = float(np.clip(0.90 + 0.015 * origin_quintile + np.random.normal(0, 0.02), 0.82, 0.99))
        self.psychological = PsychologicalCapital(
            self_efficacy=float(np.clip(0.35 + 0.1 * origin_quintile + np.random.normal(0, 0.1), 0.1, 0.95)),
            resilience_grit=resilience,
            risk_aversion_crra=float(np.clip(2.2 - 0.12 * origin_quintile, 1.2, 3.5)),
            intertemporal_discount_factor=discount,
            locus_of_control=float(np.clip(0.3 + 0.12 * origin_quintile, 0.1, 0.95)),
        )

        # Layer 5: Structural Context
        self.structural = StructuralContext(
            origin_parental_income_quintile=origin_quintile,
            origin_parental_wealth=origin_parental_wealth,
            residential_segregation_index=segregation_index,
            neighborhood_quality=float(np.clip(0.2 + 0.16 * origin_quintile, 0.05, 0.95)),
            welfare_transfer_access=1.0 if origin_quintile <= 2 else 0.2,
            spatial_transit_friction=float(np.clip(0.9 - 0.14 * origin_quintile, 0.1, 0.95)),
            gender=self.gender,
            ethnic_minority_flag=self.ethnic_minority,
        )

        # Economic Outcomes
        self.current_wage = 0.0
        self.cumulative_wealth = 0.0
        self.employment_status = "Inactive"
        self.social_status_score = float(origin_quintile * 20.0)

        # Longitudinal Trajectory Log
        self.life_trajectory: List[Dict[str, Any]] = []

    def get_state_vector(self, macro_context: Dict[str, float]) -> np.ndarray:
        """
        Encodes the agent's multi-capital state into a normalized feature vector for Deep RL.

        Returns:
            A 16-dimensional continuous numpy array representing the agent's observation space.
        """
        return np.array([
            self.age / 65.0,
            self.cognitive.crystallized_ability / 150.0,
            self.human.years_of_schooling / 20.0,
            self.human.institutional_quality_index,
            self.human.technical_skills,
            self.social.parental_network_prestige,
            min(self.social.weak_ties_count / 30.0, 1.0),
            self.social.mentorship_quality,
            self.psychological.self_efficacy,
            self.psychological.resilience_grit,
            self.psychological.intertemporal_discount_factor,
            self.structural.neighborhood_quality,
            self.structural.residential_segregation_index,
            self.current_wage / 100000.0,
            np.log1p(max(0.0, self.cumulative_wealth)) / 15.0,
            macro_context.get("unemployment_rate", 0.08),
        ], dtype=np.float32)

    def record_history(self, macro_context: Dict[str, float], action_taken: str):
        """Appends current snapshot to agent's longitudinal life trajectory."""
        snapshot = {
            "age": self.age,
            "wage": round(float(self.current_wage), 2),
            "wealth": round(float(self.cumulative_wealth), 2),
            "status": round(float(self.social_status_score), 2),
            "education_years": round(float(self.human.years_of_schooling), 1),
            "degree": self.human.highest_degree,
            "employment": self.employment_status,
            "weak_ties": self.social.weak_ties_count,
            "cognitive_iq": round(float(self.cognitive.crystallized_ability), 1),
            "action": action_taken,
            "macro_gdp_growth": macro_context.get("gdp_growth", 0.02),
        }
        self.life_trajectory.append(snapshot)
