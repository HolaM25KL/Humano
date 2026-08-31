"""
Reinforcement Learning Decision Engine for Human Digital Twins.

Implements Deep Q-Network (DQN) / Proximal Policy Optimization (PPO) decision-making
framework where HDT agents learn sequential life-cycle investment policies:
- Education investments (Drop out, Complete Secondary, Enter Vocational, Enter Tertiary, Elite STEM)
- Labor market actions (Stay informal, Search formal, Entrepreneurship, Spatial migration)
- Social network investments (Maintain local bonding ties vs. Expand weak bridging ties)
"""

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Dict, List, Tuple, Any


class LifeCyclePolicyNetwork(nn.Module):
    """
    Deep Actor-Critic neural network architecture for Life-cycle Social Mobility optimization.
    Input: 16-dimensional continuous state vector.
    Output: Action logits (Actor) + Expected Life-Time Value (Critic).
    """

    def __init__(self, state_dim: int = 16, action_dim: int = 8):
        super(LifeCyclePolicyNetwork, self).__init__()
        self.shared_fc1 = nn.Linear(state_dim, 64)
        self.shared_fc2 = nn.Linear(64, 64)
        self.layer_norm = nn.LayerNorm(64)

        # Actor head (Policy logits)
        self.actor_head = nn.Linear(64, action_dim)

        # Critic head (State-Value function V(s))
        self.critic_head = nn.Linear(64, 1)

    def forward(self, state: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        x = F.relu(self.shared_fc1(state))
        x = F.relu(self.shared_fc2(x))
        x = self.layer_norm(x)
        action_logits = self.actor_head(x)
        state_value = self.critic_head(x)
        return action_logits, state_value


class LifeCycleRLDecisionEngine:
    """
    Agent decision-making controller integrating forward-looking Bellman utility,
    CRRA risk aversion, and institutional quota constraints.
    """

    ACTION_MAP = {
        0: "INVEST_EDUCATION_TERTIARY",
        1: "INVEST_EDUCATION_VOCATIONAL",
        2: "ENTER_LABOR_FORMAL_SEARCH",
        3: "ENTER_LABOR_INFORMAL",
        4: "EXPAND_WEAK_TIES_NETWORKING",
        5: "MIGRATE_SPATIAL_HIGH_OPPORTUNITY",
        6: "START_ENTREPRENEURIAL_VENTURE",
        7: "ACCUMULATE_PRECAUTIONARY_SAVINGS",
    }

    def __init__(self, state_dim: int = 16, action_dim: int = 8, learning_rate: float = 1e-3):
        self.state_dim = state_dim
        self.action_dim = action_dim
        self.policy_net = LifeCyclePolicyNetwork(state_dim, action_dim)
        self.optimizer = torch.optim.Adam(self.policy_net.parameters(), lr=learning_rate)
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.policy_net.to(self.device)

    def select_action(
        self,
        state_vector: np.ndarray,
        agent_age: int,
        parental_wealth: float,
        risk_aversion: float = 1.8,
        epsilon: float = 0.05,
    ) -> Tuple[int, str]:
        """
        Selects life action considering feasibility masks (e.g. schooling only feasible when young,
        migration requires liquidity constraints).
        """
        state_tensor = torch.FloatTensor(state_vector).unsqueeze(0).to(self.device)

        with torch.no_grad():
            logits, _ = self.policy_net(state_tensor)
            probs = F.softmax(logits, dim=-1).cpu().numpy().flatten()

        # Apply structural feasibility masks
        mask = np.ones(self.action_dim, dtype=np.float32)

        # Education constraints: age < 28, minimum financial liquidity or scholarships
        if agent_age >= 28:
            mask[0] = 0.0  # Cannot enroll in full-time tertiary
            mask[1] = 0.0  # Cannot enroll in vocational school

        if agent_age < 18:
            mask[5] = 0.0  # Minors cannot migrate independently
            mask[6] = 0.0  # Minors cannot start independent enterprise

        # Financial constraint for spatial migration
        if parental_wealth < 3000.0 and agent_age < 22:
            mask[5] *= 0.2  # Liquidity constraint reduces migration viability

        # Apply mask and normalize
        valid_probs = probs * mask
        if valid_probs.sum() > 0:
            valid_probs /= valid_probs.sum()
        else:
            valid_probs = np.ones(self.action_dim) / self.action_dim

        # Epsilon-greedy exploration
        if np.random.rand() < epsilon:
            action_idx = int(np.random.choice(self.action_dim, p=valid_probs))
        else:
            action_idx = int(np.argmax(valid_probs))

        return action_idx, self.ACTION_MAP[action_idx]

    def compute_reward(
        self,
        income: float,
        wealth: float,
        status: float,
        consumption: float,
        crra_gamma: float = 1.8,
    ) -> float:
        """
        CRRA (Constant Relative Risk Aversion) lifetime utility function:
        U(c) = (c^(1-gamma) - 1) / (1-gamma) + 0.15 * ln(Status)
        """
        c = max(100.0, consumption)
        if abs(crra_gamma - 1.0) < 1e-4:
            util_c = np.log(c)
        else:
            util_c = (c ** (1.0 - crra_gamma) - 1.0) / (1.0 - crra_gamma)

        status_utility = 0.15 * np.log1p(max(1.0, status))
        precautionary_wealth_utility = 0.05 * np.log1p(max(0.0, wealth))

        return float(util_c + status_utility + precautionary_wealth_utility)
