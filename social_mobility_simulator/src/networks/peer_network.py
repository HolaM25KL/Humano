"""
Peer Network Module for Homophily and Social Capital Contagion.
"""

import networkx as nx
import numpy as np
from typing import Dict, List, Any


class PeerNetwork:
    """Dynamic homophily network where social ties cluster by socioeconomic quintile."""

    def __init__(self, homophily_parameter: float = 0.80):
        self.homophily = homophily_parameter
        self.graph = nx.Graph()

    def generate_network(self, agents: List[Any]) -> nx.Graph:
        """Constructs an Erdős-Rényi / Watts-Strogatz homophily graph."""
        self.graph.clear()
        for ag in agents:
            self.graph.add_node(
                ag.agent_id,
                quintile=ag.structural.origin_parental_income_quintile,
                iq=ag.cognitive.crystallized_ability,
                degree=ag.human.highest_degree
            )

        nodes = list(self.graph.nodes(data=True))
        n = len(nodes)
        for i in range(n):
            for j in range(i + 1, min(n, i + 35)):
                q_i = nodes[i][1]["quintile"]
                q_j = nodes[j][1]["quintile"]
                prob = np.exp(-self.homophily * abs(q_i - q_j)) * 0.35
                if np.random.rand() < prob:
                    self.graph.add_edge(nodes[i][0], nodes[j][0])

        return self.graph
