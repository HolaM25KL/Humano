import React, { useState } from "react";
import { SimulationResults } from "../types/simulation";
import { ShieldCheck, AlertTriangle, FileText, CheckCircle2, Award, Zap, Download } from "lucide-react";

interface EthicsAuditViewProps {
  simulationResults: SimulationResults;
}

export const EthicsAuditView: React.FC<EthicsAuditViewProps> = ({ simulationResults }) => {
  const { fairnessMetrics, shapValues, activePolicy, country } = simulationResults;
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadEIA = () => {
    const eiaContent = {
      assessment_id: `EIA-2026-${country.id.toUpperCase()}-${activePolicy.id.toUpperCase()}`,
      title: "Ethical Impact Assessment & Algorithmic Fairness Audit",
      date_generated: new Date().toISOString(),
      standards_evaluated: ["IEEE 7000-2021", "EU AI Act High-Risk Policy Sandbox", "OECD Recommendation on AI (2024)"],
      evaluated_country: country.name,
      evaluated_policy: activePolicy.name,
      summary_findings: {
        demographic_parity_gender: `${fairnessMetrics.demographicParityGender} (Compliance threshold >= 0.80)`,
        disparate_impact_minority: `${fairnessMetrics.disparateImpactMinority} (EEOC 80% Rule)`,
        equalized_odds_gap: `${fairnessMetrics.equalizedOddsDifference} (Target < 0.10)`,
      },
      shap_feature_importance: shapValues,
      prescriptive_guidance: [
        "El modelo de HDT-RL debe emplearse exclusivamente para evaluar reformas estructurales de macro-política, nunca para perfilamiento crediticio o social scoring individual.",
        "Se aplicó imputación por cadenas de ecuaciones (MICE) para corregir el sesgo de deserción en los paneles NIDS/IHDS/POF.",
      ]
    };

    const blob = new Blob([JSON.stringify(eiaContent, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `EIA_Report_${country.id}_${activePolicy.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div id="ethics-audit-view-root" className="space-y-6 font-mono">
      {/* Top Banner: Ethical Standards Certification */}
      <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl flex flex-wrap items-center justify-between gap-4 font-sans">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              Auditoría Ética & Evaluación de Impacto Algorítmico (EIA)
            </h2>
          </div>
          <p className="text-xs text-white/40 mt-1">
            Certificación formal bajo el estándar IEEE 7000-2021 y directrices de IA explicable (XAI) de la OCDE.
          </p>
        </div>

        <button
          id="btn-download-eia"
          onClick={handleDownloadEIA}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-mono font-semibold rounded-lg border border-white/10 transition shadow-sm"
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          {downloaded ? "REPORT_EXPORTED_JSON" : "EXPORT_EIA_REPORT.JSON"}
        </button>
      </div>

      {/* Fairness Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-sans">
        {/* Metric 1: Demographic Parity */}
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between font-mono">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-white/70">Paridad de Género</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-emerald-400">
              {fairnessMetrics.demographicParityGender}
            </span>
            <span className="text-xs text-white/40 font-mono">Ratio (M/F)</span>
          </div>
          <div className="w-full bg-[#050608] h-2 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981]"
              style={{ width: `${Math.min(100, fairnessMetrics.demographicParityGender * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-white/40 leading-relaxed font-mono">
            Mide si la probabilidad de ascenso social es equilibrada entre géneros (Umbral &ge; 0.80).
          </p>
        </div>

        {/* Metric 2: Disparate Impact Ratio */}
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between font-mono">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-white/70">Regla de los 4/5 (Impacto)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-cyan-400">
              {fairnessMetrics.disparateImpactMinority}
            </span>
            <span className="text-xs text-white/40 font-mono">EEOC 80%</span>
          </div>
          <div className="w-full bg-[#050608] h-2 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-cyan-500 rounded-full shadow-[0_0_8px_#06b6d4]"
              style={{ width: `${Math.min(100, fairnessMetrics.disparateImpactMinority * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-white/40 leading-relaxed font-mono">
            Tasa de acceso a empleos formales en grupos vulnerables vs grupo de referencia.
          </p>
        </div>

        {/* Metric 3: Equalized Odds */}
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between font-mono">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-white/70">Igualdad de Oportunidades</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-indigo-400">
              {fairnessMetrics.equalizedOddsDifference}
            </span>
            <span className="text-xs text-white/40 font-mono">Brecha TPR</span>
          </div>
          <div className="w-full bg-[#050608] h-2 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_#6366f1]"
              style={{ width: `${Math.max(10, (1 - fairnessMetrics.equalizedOddsDifference) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-white/40 leading-relaxed font-mono">
            Tasa de verdaderos positivos en admisiones terciarias condicional a habilidad.
          </p>
        </div>
      </div>

      {/* SHAP Feature Attributions Waterfall */}
      <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl font-sans">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
            <Zap className="w-4 h-4 text-orange-400" />
            Explicabilidad del Modelo (Valores SHAP para Agentes HDT)
          </h3>
          <span className="text-[10px] font-mono text-cyan-400">TREESHAP / KERNELSHAP</span>
        </div>
        <p className="text-xs text-white/40 mb-4">
          Contribución marginal de cada factor en la recompensa acumulada y el salario terminal del agente.
        </p>

        <div className="space-y-3 font-mono">
          {shapValues.map((item, idx) => {
            const isPositive = item.importance > 0;
            const widthPct = Math.abs(item.importance) * 200;
            return (
              <div key={idx} className="bg-[#050608] p-3 rounded-lg border border-white/10 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-white">{item.feature}</span>
                    <span className={`font-mono font-bold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                      {isPositive ? `+${item.importance}` : `${item.importance}`} SHAP
                    </span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isPositive ? "bg-emerald-400" : "bg-rose-400"}`}
                      style={{ width: `${Math.min(100, widthPct)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-white/40 block mt-1 font-sans">{item.impact}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
