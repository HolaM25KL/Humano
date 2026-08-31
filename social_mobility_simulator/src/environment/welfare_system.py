"""
Fiscal & Welfare System Module.

Simulates progressive income taxes, progressive wealth/inheritance taxes,
Conditional Cash Transfers (e.g., Bolsa Família, Child Support Grants),
and public endowment redistribution.
"""

from typing import Dict, Any


class WelfareFiscalSystem:
    """Tax and Transfer redistribution module."""

    def __init__(self, inheritance_tax_rate: float = 0.0, cct_active: bool = True):
        self.inheritance_tax_rate = inheritance_tax_rate
        self.cct_active = cct_active

    def calculate_net_income(self, gross_wage: float, origin_quintile: int) -> float:
        """Applies progressive income tax schedule and social safety nets."""
        if gross_wage < 5000.0:
            tax = 0.0
            transfer = 1200.0 if (self.cct_active and origin_quintile <= 2) else 0.0
        elif gross_wage < 25000.0:
            tax = gross_wage * 0.12
            transfer = 400.0 if (self.cct_active and origin_quintile == 1) else 0.0
        elif gross_wage < 80000.0:
            tax = gross_wage * 0.28
            transfer = 0.0
        else:
            tax = gross_wage * 0.42
            transfer = 0.0

        return max(0.0, gross_wage - tax + transfer)

    def process_bequest(self, parental_wealth: float) -> Dict[str, float]:
        """Calculates inheritance after progressive inheritance taxes."""
        taxable_threshold = 50000.0
        if parental_wealth > taxable_threshold and self.inheritance_tax_rate > 0:
            tax_due = (parental_wealth - taxable_threshold) * self.inheritance_tax_rate
            net_bequest = parental_wealth - tax_due
            return {"net_bequest": net_bequest, "tax_revenue_generated": tax_due}
        return {"net_bequest": parental_wealth, "tax_revenue_generated": 0.0}
