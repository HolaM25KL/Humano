import React from "react";
import { SimulationResults } from "../types/simulation";
import { Grid, BarChart3, TrendingDown, Layers, ArrowUpRight, HelpCircle } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  Line,
  ComposedChart
} from "recharts";

interface MetricsViewProps {
  simulationResults: SimulationResults;
}

export const MetricsView: React.FC<MetricsViewProps> = ({ simulationResults }) => {
  const { transitionMatrix, estimatedIGE, estimatedGini, q1ToQ5MobilityRate, channelDecomposition, country } = simulationResults;

  // Format Gatsby Curve International Benchmark Points
  const gatsbyData = [
    { name: "Dinamarca", gini: 0.27, ige: 0.15, fill: "#10b981" },
    { name: "Noruega", gini: 0.26, ige: 0.17, fill: "#10b981" },
    { name: "Canadá", gini: 0.32, ige: 0.29, fill: "#06b6d4" },
    { name: "Alemania", gini: 0.30, ige: 0.32, fill: "#3b82f6" },
    { name: "Reino Unido", gini: 0.35, ige: 0.50, fill: "#8b5cf6" },
    { name: "Estados Unidos", gini: 0.41, ige: 0.47, fill: "#f59e0b" },
    { name: "India (IHDS)", gini: 0.49, ige: 0.64, fill: "#f97316" },
    { name: "Brasil (POF)", gini: 0.53, ige: 0.58, fill: "#ec4899" },
    { name: "Sudáfrica (NIDS)", gini: 0.63, ige: 0.68, fill: "#ef4444" },
    {
      name: `Simulación Activa (${country.name.split(" ")[0]})`,
      gini: estimatedGini,
      ige: estimatedIGE,
      fill: "#38bdf8",
      isCurrent: true,
    }
  ];

  // Quintile labels
  const qLabels = ["Q1 (Más Pobre)", "Q2", "Q3", "Q4", "Q5 (Más Rico)"];

  // Helper color for transition heatmap
  const getCellColor = (val: number, isDiagonal: boolean) => {
    if (isDiagonal) {
      if (val > 0.5) return "bg-rose-950/70 text-rose-300 border-rose-500/40";
      if (val > 0.35) return "bg-amber-950/70 text-amber-300 border-amber-500/40";
      return "bg-white/10 text-white border-white/10";
    }
    // High upward mobility from Q1
    if (val > 0.15) return "bg-emerald-950/70 text-emerald-300 border-emerald-500/40";
    if (val > 0.08) return "bg-cyan-950/70 text-cyan-300 border-cyan-500/40";
    return "bg-[#050608] text-white/40 border-white/5";
  };

  return (
    <div id="metrics-view-root" className="space-y-6">
      {/* Top Econometric Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-4 shadow-2xl">
          <span className="text-[10px] text-white/40 block font-mono uppercase tracking-wider">Elasticidad Intergeneracional (IGE)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-white">{estimatedIGE.toFixed(3)}</span>
            <span className="text-[10px] text-cyan-400 font-mono">β_OLS</span>
          </div>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            {estimatedIGE > 0.5 ? "Alta persistencia (baja movilidad)." : "Movilidad social fluida."}
          </p>
        </div>

        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-4 shadow-2xl">
          <span className="text-[10px] text-white/40 block font-mono uppercase tracking-wider">Probabilidad Salto Q1 ➔ Q5</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {(q1ToQ5MobilityRate * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-medium">Top-Bottom</span>
          </div>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            Probabilidad condicional de ascenso del 20% más pobre al 20% más rico.
          </p>
        </div>

        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-4 shadow-2xl">
          <span className="text-[10px] text-white/40 block font-mono uppercase tracking-wider">Coeficiente de Gini</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-white">{estimatedGini.toFixed(3)}</span>
            <span className="text-[10px] text-white/40 font-mono">Dispersión</span>
          </div>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            Desigualdad salarial entre los 1,000 agentes simulados.
          </p>
        </div>

        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-4 shadow-2xl">
          <span className="text-[10px] text-white/40 block font-mono uppercase tracking-wider">Trampa de Pobreza (Q1 ➔ Q1-Q2)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-orange-400">
              {((transitionMatrix[0][0] + transitionMatrix[0][1]) * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-orange-400 font-mono font-medium">Rigidez</span>
          </div>
          <p className="text-[11px] text-white/40 mt-1 font-mono">
            Descendientes de Q1 que permanecen en el 40% inferior.
          </p>
        </div>
      </div>

      {/* Main Grid: 5x5 Transition Matrix & Great Gatsby Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 5x5 Intergenerational Transition Matrix */}
        <div className="lg:col-span-6 bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                <Grid className="w-4 h-4 text-cyan-400" />
                Matriz de Transición Intergeneracional (5x5)
              </h3>
              <span className="text-[10px] text-cyan-400 font-mono">P(Hijo | Padre)</span>
            </div>
            <p className="text-xs text-white/40 mb-4">
              Cada fila suma 100%. La diagonal principal refleja inercia dinástica; las esquinas reflejan movilidad extrema.
            </p>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-[10px] font-semibold text-white/40 text-left font-mono">Padre \ Hijo</th>
                    {qLabels.map((ql, idx) => (
                      <th key={idx} className="p-2 text-[10px] font-semibold text-white font-mono">
                        Q{idx + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transitionMatrix.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="p-2 text-xs font-semibold text-white text-left font-mono">
                        Q{rIdx + 1}
                      </td>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        const pct = (val * 100).toFixed(1);
                        return (
                          <td key={cIdx} className="p-1">
                            <div
                              className={`p-2.5 rounded border text-xs font-mono font-bold transition-all ${getCellColor(
                                val,
                                isDiag
                              )}`}
                              title={`Padre en Q${rIdx + 1} ➔ Hijo en Q${cIdx + 1}: ${pct}%`}
                            >
                              {pct}%
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono text-white/40">
            <span>Inercia en Pobreza (Q1➔Q1): <strong className="text-rose-400 font-bold">{(transitionMatrix[0][0] * 100).toFixed(1)}%</strong></span>
            <span>Inercia en Élite (Q5➔Q5): <strong className="text-orange-400 font-bold">{(transitionMatrix[4][4] * 100).toFixed(1)}%</strong></span>
          </div>
        </div>

        {/* Great Gatsby Curve Interactive Chart */}
        <div className="lg:col-span-6 bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Curva de Great Gatsby (Gini vs. IGE)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                CORAK / KRUEGER
              </span>
            </div>
            <p className="text-xs text-white/40 mb-4">
              Correlación empírica internacional entre la desigualdad de ingresos (Gini) y la persistencia dinástica (IGE).
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                  <XAxis
                    type="number"
                    dataKey="gini"
                    name="Gini"
                    domain={[0.2, 0.7]}
                    tick={{ fill: "#64748b", fontSize: 10, fontFamily: "monospace" }}
                    label={{ value: "Coeficiente de Gini", position: "insideBottom", offset: -12, fill: "#94a3b8", fontSize: 10, fontFamily: "monospace" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="ige"
                    name="IGE"
                    domain={[0.1, 0.8]}
                    tick={{ fill: "#64748b", fontSize: 10, fontFamily: "monospace" }}
                    label={{ value: "IGE (Persistencia)", angle: -90, position: "insideLeft", offset: 5, fill: "#94a3b8", fontSize: 10, fontFamily: "monospace" }}
                  />
                  <ZAxis range={[70, 220]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    content={({ payload }) => {
                      if (!payload || !payload.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div className="bg-[#050608] p-2.5 rounded border border-white/10 text-xs shadow-2xl text-white font-mono">
                          <strong className="text-cyan-400 block">{data.name}</strong>
                          <div className="mt-1">Gini: {data.gini.toFixed(3)}</div>
                          <div>IGE: {data.ige.toFixed(3)}</div>
                        </div>
                      );
                    }}
                  />
                  <Scatter name="Países" data={gatsbyData}>
                    {gatsbyData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.fill}
                        stroke={entry.isCurrent ? "#ffffff" : "none"}
                        strokeWidth={entry.isCurrent ? 2 : 0}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-2 text-[11px] font-mono text-white/40 bg-[#050608] p-2.5 rounded-lg border border-white/5">
            <span className="text-cyan-400 font-semibold">NODO ACTIVO:</span> Posición simulada. Intervenciones integradas desplazan la economía hacia el cuadrante nórdico de alta movilidad.
          </div>
        </div>
      </div>

      {/* Oaxaca-Blinder / Shapley Channel Decomposition */}
      <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
            <Layers className="w-4 h-4 text-cyan-400" />
            Descomposición de Canales de Movilidad (Oaxaca-Blinder / Shapley)
          </h3>
          <span className="text-[10px] text-cyan-400 font-mono">ATRIBUCIÓN DE VARIANZA</span>
        </div>
        <p className="text-xs text-white/40 mb-4">
          Porcentaje de la varianza en los ingresos filiales explicada por cada vector de capital.
        </p>

        <div className="space-y-3 font-mono">
          {channelDecomposition.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-white">{item.channel}</span>
                <span className="font-mono font-bold text-cyan-400">{item.percentage}%</span>
              </div>
              <div className="w-full bg-[#050608] h-2 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-all duration-500 shadow-[0_0_8px_#06b6d4]"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className="text-[10px] text-white/40 block font-sans">{item.description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
