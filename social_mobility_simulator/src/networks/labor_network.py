"""
Labor Referral Network Module based on Granovetter's Weak Ties.
"""

import networkx as nx
import numpy as np


class LaborNetwork:
    """Models occupational gatekeeping and informal referral pathways."""

    def __init__(self, referral_efficiency: float = 0.65):
        self.referral_efficiency = referral_efficiency
        self.referral_graph = nx.Graph()

    def transmit_job_opening(self, vacancy_prestige: float, sender_weak_ties: int) -> bool:
        """Determines if a high-paying job opportunity is percolated to the worker."""
        hazard_rate = 1.0 - np.exp(-0.06 * sender_weak_ties * vacancy_prestige * self.referral_efficiency)
        return float(np.random.rand()) < hazard_rate
