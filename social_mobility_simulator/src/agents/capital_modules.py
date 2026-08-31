"""
Capital Accumulation & Complementarity Dynamics Module.

Implements structural equations grounded in:
1. Heckman (2006) Technology of Skill Formation: Dynamic complementarity (skills beget skills).
2. Granovetter (1973) The Strength of Weak Ties: Referral multiplier on wage offers.
3. Chetty & Hendren (2018) Causal Effects of Neighborhoods on Intergenerational Mobility.
4. Mincer (1974) Extended Human Capital Wage Equations with Gender/Race discounts.
"""

import numpy as np
from typing import Dict, Any


class CapitalDynamicsEngine:
    """
    Computes cross-capital transformations, non-linear returns, and depreciation
    over each discrete time-step (1 simulation year).
    """

    @staticmethod
    def evolve_cognitive_capital(
        current_iq: float,
        nutrition_index: float,
        early_stimulation: float,
        school_quality: float,
        parental_education: float,
        age: int,
        health_shock: float = 0.0,
    ) -> float:
        """
        Heckman skill formation: Early childhood (age 0-5) has the highest plasticity.
        Self-productivity and dynamic complementarity drive returns.
        """
        if age <= 5:
            # Critical developmental period
            plasticity = 0.85
            stim_boost = (nutrition_index * 0.4 + early_stimulation * 0.6) * 18.0
            new_iq = current_iq * 0.8 + stim_boost + np.random.normal(0, 1.5)
        elif 6 <= age <= 18:
            # Schooling period
            plasticity = 0.35
            school_boost = school_quality * 5.0 + (parental_education / 16.0) * 3.0
            new_iq = current_iq + plasticity * (school_boost - 3.0) - health_shock * 4.0
        else:
            # Adult period: modest crystallized growth, slow fluid decline
            depreciation = 0.003 * max(0, age - 45)
            new_iq = current_iq * (1.0 - depreciation) - health_shock * 2.0

        return float(np.clip(new_iq, 55.0, 165.0))

    @staticmethod
    def compute_mincerian_wage(
        years_schooling: float,
        institutional_quality: float,
        experience: float,
        cognitive_iq: float,
        weak_ties_count: int,
        mentorship_quality: float,
        neighborhood_quality: float,
        segregation_index: float,
        gender: str,
        ethnic_minority: bool,
        macro_wage_index: float = 1.0,
    ) -> float:
        """
        Extended Mincerian wage equation with network and spatial penalties:
        ln(w) = b0 + b1*S + b2*InstQuality + b3*Exp + b4*Exp^2 + b5*Cognitive
                + b6*ln(WeakTies) + b7*Mentorship - b8*SpatialMismatch - GenderPenalty - RacePenalty
        """
        # Baseline parameter calibration
        beta_0 = 8.5  # Base log wage level (~$4,900 annual baseline)
        beta_schooling = 0.095  # 9.5% return per year of schooling
        beta_inst_quality = 0.28  # Premium for elite vs substandard institutions
        beta_exp = 0.042
        beta_exp_sq = -0.00065
        beta_cognitive = 0.006 * (cognitive_iq - 100.0)  # Standardized ability premium

        # Network premia (Granovetter referral wage premium)
        weak_ties_eff = np.log1p(max(0, weak_ties_count)) * 0.065
        mentorship_eff = mentorship_quality * 0.18

        # Spatial penalty (Chetty neighborhood gradient)
        spatial_penalty = segregation_index * (1.0 - neighborhood_quality) * 0.32

        # Demographic penalties (calibrated from South Africa / Brazil / India data)
        gender_penalty = 0.18 if gender == "Female" else 0.0
        minority_penalty = 0.14 if ethnic_minority else 0.0

        # Non-linear complementarity (Cognitive * Schooling Quality)
        synergy = 0.04 * (cognitive_iq / 100.0) * institutional_quality

        log_wage = (
            beta_0
            + beta_schooling * years_schooling
            + beta_inst_quality * institutional_quality
            + beta_exp * experience
            + beta_exp_sq * (experience ** 2)
            + beta_cognitive
            + weak_ties_eff
            + mentorship_eff
            + synergy
            - spatial_penalty
            - gender_penalty
            - minority_penalty
            + np.random.normal(0, 0.18)  # Idiosyncratic productivity shock
        )

        wage = np.exp(log_wage) * macro_wage_index
        return float(max(1200.0, wage))
