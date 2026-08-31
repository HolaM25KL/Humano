"""
3D WebGL / Three.js Social Mobility Explorer Generator.

Exports 3D multi-dimensional embeddings:
1. HDT 5-Capital Layer Hyper-Space Coordinate System.
2. 3D Dynamic Lifelines: Age (X) x Income (Y) x Social Status (Z).
3. 3D Complex Network Topology (Kinship + Homophily + Granovetter Weak Ties).
"""

from typing import Dict, List, Any
import json


class ThreeJSExplorerExporter:
    """Generates WebGL / Three.js scene definitions for browser-based 3D exploration."""

    @staticmethod
    def export_agent_3d_lifeline(agent_trajectory: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Converts chronological lifecycle states into 3D curve vertices."""
        vertices = []
        for step in agent_trajectory:
            x = float(step["age"])  # X: Life cycle age (0 to 65)
            y = float(step["wage"] / 1000.0)  # Y: Annual wage (in k USD)
            z = float(step["status"])  # Z: Multidimensional social status
            vertices.append({"x": x, "y": y, "z": z, "degree": step["degree"], "action": step["action"]})

        return {
            "type": "3D_LIFELINE_CURVE",
            "vertices": vertices,
            "total_points": len(vertices),
        }

    @staticmethod
    def export_capital_radar_mesh(capital_layers: Dict[str, float]) -> Dict[str, Any]:
        """Builds 5-dimensional radar hull vertices for 3D capital inspection."""
        return {
            "cognitive": capital_layers.get("cognitive", 100.0),
            "human": capital_layers.get("human", 12.0),
            "social": capital_layers.get("social", 0.5),
            "psychological": capital_layers.get("psychological", 0.6),
            "structural": capital_layers.get("structural", 0.4),
        }
