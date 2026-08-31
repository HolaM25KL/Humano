"""
Great Gatsby Curve Module (Corak / Krueger / Stiglitz).

Models the empirical relationship between cross-sectional inequality (Gini)
and intergenerational persistence (IGE).
"""

from typing import Dict, List, Any
import numpy as np


class GatsbyCurveEngine:
    """Generates Great Gatsby coordinates and policy displacement vectors."""

    BENCHMARK_COUNTRIES = [
        {"country": "Denmark", "gini": 0.27, "ige": 0.15, "region": "Nordic"},
        {"country": "Norway", "gini": 0.26, "ige": 0.17, "region": "Nordic"},
        {"country": "Finland", "gini": 0.28, "ige": 0.18, "region": "Nordic"},
        {"country": "Canada", "gini": 0.32, "ige": 0.29, "region": "North America"},
        {"country": "Germany", "gini": 0.30, "ige": 0.32, "region": "Europe"},
        {"country": "United Kingdom", "gini": 0.35, "ige": 0.50, "region": "Europe"},
        {"country": "United States", "gini": 0.41, "ige": 0.47, "region": "North America"},
        {"country": "India (IHDS)", "gini": 0.49, "ige": 0.64, "region": "South Asia"},
        {"country": "Brazil (POF)", "gini": 0.53, "ige": 0.58, "region": "Latin America"},
        {"country": "South Africa (NIDS)", "gini": 0.63, "ige": 0.68, "region": "Sub-Saharan Africa"},
    ]

    @staticmethod
    def get_regression_line() -> Tuple[float, float]:
        """Calculates international empirical Gatsby slope: IGE = a + b * Gini."""
        ginis = np.array([c["gini"] for c in GatsbyCurveEngine.BENCHMARK_COUNTRIES])
        iges = np.array([c["ige"] for c in GatsbyCurveEngine.BENCHMARK_COUNTRIES])
        slope, intercept = np.polyfit(ginis, iges, 1)
        return float(slope), float(intercept)
