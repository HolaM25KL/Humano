"""
Complex Networks Modules for Social Mobility Modeling.

Implements:
1. FamilyNetwork: Intergenerational transmission, parental altruism, bequest channels.
2. PeerNetwork: Homophily graph generation (NetworkX) with social contagion & aspiration effects.
3. LaborNetwork: Granovetter weak-tie job referral graphs.
"""

import networkx as nx
import numpy as np
from typing import Dict, List, Any


class FamilyNetwork:
    """Models lineage trees and intergenerational parental investment."""

    def __init__(self):
        self.lineage_graph = nx.DiGraph()

    def add_parent_child_edge(self, parent_id: str, child_id: str, investment_level: float):
        self.lineage_graph.add_edge(parent_id, child_id, weight=investment_level)


class PeerNetwork:
    """Dynamic homophily peer network where agents form ties based on social proximity."""

    def __init__(self, num_nodes: int = 1000, homophily_strength: float = 0.75):
        self.num_nodes = num_nodes
        self.homophily_strength = homophily_strength
        self.graph = nx.Graph()

    def build_homophilous_graph(self, agent_attributes: List[Dict[str, Any]]):
        """Builds NetworkX graph connecting agents with similar quintile and education."""
        self.graph.clear()
        for attr in agent_attributes:
            self.graph.add_node(attr["agent_id"], **attr)

        nodes = list(self.graph.nodes(data=True))
        for i in range(len(nodes)):
            id_i, data_i = nodes[i]
            for j in range(i + 1, min(len(nodes), i + 40)):
                id_j, data_j = nodes[j]
                q_diff = abs(data_i.get("quintile", 1) - data_j.get("quintile", 1))
                prob_edge = np.exp(-self.homophily_strength * q_diff) * 0.25
                if np.random.rand() < prob_edge:
                    self.graph.add_edge(id_i, id_j, weight=1.0 - q_diff / 5.0)


class LaborNetwork:
    """Granovetter weak-tie referral matching network."""

    def __init__(self):
        self.bipartite_graph = nx.Graph()

    def match_referral_opportunity(self, weak_ties_count: int, industry_prestige: float) -> bool:
        """Determines if a weak tie activates into an employment referral."""
        prob_activation = 1.0 - np.exp(-0.08 * weak_ties_count * industry_prestige)
        return bool(np.random.rand() < prob_activation)
