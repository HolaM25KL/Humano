"""
Segmented Labor Market Module.

Models dual/segmented labor market structures in developing economies:
- Informal subsistence sector (flexible, no barriers, low returns).
- Low-skill formal sector (minimum wage floor, employment protection).
- High-skill corporate/technology sector (high returns, credentials & referral gates).
- Public civil service sector (quota-based, stable pensions).
"""

from typing import Dict, Any
import numpy as np


class SegmentedLaborMarket:
    """Labor market matching and wage determination engine."""

    def __init__(self, country_code: str = "south_africa"):
        self.country_code = country_code
        self.informal_share = 0.35 if country_code == "brazil" else (0.80 if country_code == "india" else 0.30)
        self.minimum_wage = 3500.0  # Annual equivalent

    def match_worker(
        self,
        years_schooling: float,
        degree: str,
        cognitive_iq: float,
        weak_ties: int,
        macro_unemployment: float,
    ) -> Dict[str, Any]:
        """
        Determines the sector assignment based on signaling and network referrals.
        """
        # Referral score enhances access to formal high-skill jobs
        referral_power = min(1.0, weak_ties / 15.0)

        prob_formal_high = 0.05 + 0.15 * (1.0 if degree in ["Tertiary", "EliteTertiary"] else 0.0) + 0.25 * referral_power
        prob_formal_low = 0.40 - 0.20 * macro_unemployment
        prob_informal = max(0.1, 1.0 - prob_formal_high - prob_formal_low)

        total = prob_formal_high + prob_formal_low + prob_informal
        probs = [prob_formal_high / total, prob_formal_low / total, prob_informal / total]

        chosen = np.random.choice(["FormalHigh", "FormalLow", "Informal"], p=probs)
        return {
            "sector": chosen,
            "referral_assisted": bool(referral_power > 0.4),
        }
