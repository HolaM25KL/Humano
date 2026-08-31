"""
Education System Module.

Simulates quota constraints, quality stratification (public vs elite private),
tuition barriers, affirmative action policies, and vocational training channels.
"""

from typing import Dict, Any
import numpy as np


class EducationSystem:
    """Stratified education pipeline with merit and affirmative action quotas."""

    def __init__(self, tertiary_capacity_rate: float = 0.22, affirmative_action_quota: float = 0.0):
        self.tertiary_capacity_rate = tertiary_capacity_rate
        self.affirmative_action_quota = affirmative_action_quota

    def evaluate_admission(
        self,
        cognitive_iq: float,
        parental_wealth: float,
        ethnic_minority: bool,
        policy_access_expansion: float = 0.0,
    ) -> Dict[str, Any]:
        """Evaluates admission to tertiary and elite institutions."""
        effective_capacity = self.tertiary_capacity_rate * (1.0 + policy_access_expansion)
        iq_cutoff = 110.0 - policy_access_expansion * 15.0

        if ethnic_minority and self.affirmative_action_quota > 0:
            iq_cutoff -= 8.0

        admitted = cognitive_iq >= iq_cutoff or parental_wealth > 25000.0
        elite_track = admitted and (cognitive_iq > 125.0 or parental_wealth > 60000.0)

        return {
            "admitted_tertiary": admitted,
            "elite_track": elite_track,
            "institutional_quality": 0.95 if elite_track else (0.75 if admitted else 0.40),
        }
