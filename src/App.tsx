/**
 * Social Mobility Simulator (HDT-ABM-RL)
 * Main Application Interface.
 */

import React, { useState, useEffect } from "react";
import {
  CountryCalibration,
  PolicyParams,
  SimulationResults,
  AgentHDT,
} from "./types/simulation";
import {
  COUNTRY_CALIBRATIONS,
  PRESET_POLICIES,
  runSimulation,
} from "./services/simulationEngine";
import { ThreeExplorer3D } from "./components/ThreeExplorer3D";
import { PolicyStudio } from "./components/PolicyStudio";
import { MetricsView } from "./components/MetricsView";
import { EthicsAuditView } from "./components/EthicsAuditView";
import { CountryBenchmarkView } from "./components/CountryBenchmarkView";
import { CodebaseExplorer } from "./components/CodebaseExplorer";
import { GeminiCopilot } from "./components/GeminiCopilot";
import { ReportsView } from "./components/ReportsView";

import {
  Globe,
  Sliders,
  BarChart2,
  ShieldCheck,
  Database,
  Code2,
  Bot,
  Layers,
  Sparkles,
  Users,
  Activity,
  Award,
  BookOpen,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  FileDown,
} from "lucide-react";

export default function App() {
  const [currentCountry, setCurrentCountry] = useState<CountryCalibration>(
    COUNTRY_CALIBRATIONS.south_africa
  );
  const [activePolicy, setActivePolicy] = useState<PolicyParams>(
    PRESET_POLICIES.base
  );
  const [simulationResults, setSimulationResults] = useState<SimulationResults>(
    () => runSimulation("south_africa", PRESET_POLICIES.base, 1000)
  );
  const [selectedAgent, setSelectedAgent] = useState<AgentHDT | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    "explorer_3d" | "policy_studio" | "metrics" | "ethics" | "benchmarks" | "codebase" | "copilot" | "reports"
  >("explorer_3d");

  // Run or re-run simulation
  const handleExecuteSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const results = runSimulation(currentCountry.id, activePolicy, 1000);
      setSimulationResults(results);
      if (results.agents.length > 0) {
        // Select an illustrative mobile agent from Q1
        const upwardAgent = results.agents.find((a) => a.originQuintile === 1 && a.finalQuintile >= 4) || results.agents[0];
        setSelectedAgent(upwardAgent);
      }
      setIsSimulating(false);
    }, 450);
  };

  const handleCountryChange = (countryId: string) => {
    const nextCountry = COUNTRY_CALIBRATIONS[countryId] || COUNTRY_CALIBRATIONS.south_africa;
    setCurrentCountry(nextCountry);
    const results = runSimulation(nextCountry.id, activePolicy, 1000);
    setSimulationResults(results);
    setSelectedAgent(results.agents[0] || null);
  };

  const handlePolicyChange = (policy: PolicyParams) => {
    setActivePolicy(policy);
    const results = runSimulation(currentCountry.id, policy, 1000);
    setSimulationResults(results);
    setSelectedAgent(results.agents[0] || null);
  };

  useEffect(() => {
    if (!selectedAgent && simulationResults.agents.length > 0) {
      setSelectedAgent(simulationResults.agents[0]);
    }
  }, [simulationResults]);

  return (
    <div className="min-h-screen bg-[#050608] text-[#D1D5DB] flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Immersive HUD Header */}
      <header className="border-b border-white/10 bg-[#0A0C10] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full border-2 border-cyan-500 flex items-center justify-center shadow-[0_0_10px_rgba(6,182,212,0.5)] flex-shrink-0">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-sm font-bold tracking-[0.2em] uppercase text-white">
                  Social Mobility Simulator
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  HDT-ABM-RL v3.11
                </span>
              </div>
              <p className="text-[10px] text-cyan-500/70 font-mono tracking-wider">
                HDT-FRAMEWORK // CORE_ENGINE: ACTIVE // MULTI-CAPITAL SYSTEM
              </p>
            </div>
          </div>

          {/* Quick Context Summary HUD Nodes */}
          <div className="flex items-center gap-6 text-[11px] font-mono">
            <div className="flex flex-col items-end">
              <span className="text-white/40 uppercase text-[9px] tracking-wider">Calibration Node</span>
              <span className="text-cyan-400 font-semibold">{currentCountry.name.split(" ")[0]} ({currentCountry.datasetName.split(" ")[0]})</span>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-white/40 uppercase text-[9px] tracking-wider">Estimated IGE</span>
              <span className="text-white font-bold">{simulationResults.estimatedIGE}</span>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-white/40 uppercase text-[9px] tracking-wider">Q1➔Q5 Ascent Rate</span>
              <span className="text-emerald-400 font-bold">
                {(simulationResults.q1ToQ5MobilityRate * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto gap-1.5 border-t border-white/5 pt-2 pb-2">
          <button
            id="tab-btn-explorer"
            onClick={() => setActiveTab("explorer_3d")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "explorer_3d"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Explorador 3D WebGL
            {activeTab === "explorer_3d" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-policy-studio"
            onClick={() => setActiveTab("policy_studio")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "policy_studio"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            Simulador & Políticas
            {activeTab === "policy_studio" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-metrics"
            onClick={() => setActiveTab("metrics")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "metrics"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
            Métricas & Gatsby
            {activeTab === "metrics" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-ethics"
            onClick={() => setActiveTab("ethics")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "ethics"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Auditoría Ética & XAI
            {activeTab === "ethics" && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>}
          </button>

          <button
            id="tab-btn-benchmarks"
            onClick={() => setActiveTab("benchmarks")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "benchmarks"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            Calibración Empírica
            {activeTab === "benchmarks" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-codebase"
            onClick={() => setActiveTab("codebase")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "codebase"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-cyan-400" />
            Código & Notebooks
            {activeTab === "codebase" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-copilot"
            onClick={() => setActiveTab("copilot")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "copilot"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            Copiloto AI (Gemini)
            {activeTab === "copilot" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>

          <button
            id="tab-btn-reports"
            onClick={() => setActiveTab("reports")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono tracking-wide whitespace-nowrap transition-all ${
              activeTab === "reports"
                ? "bg-white/10 border border-cyan-500/40 text-white shadow-[0_0_10px_rgba(6,182,212,0.2)] font-semibold"
                : "border border-transparent hover:border-white/10 text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <FileDown className="w-3.5 h-3.5 text-cyan-400" />
            Reportes (PDF/Word/Excel)
            {activeTab === "reports" && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === "explorer_3d" && (
          <div className="space-y-6">
            <ThreeExplorer3D
              simulationResults={simulationResults}
              selectedAgent={selectedAgent}
              onSelectAgent={setSelectedAgent}
            />

            {/* Agent HDT Inspector Drawer */}
            {selectedAgent && (
              <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none uppercase font-mono text-5xl rotate-12">
                  HDT_INSPECTOR
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold font-mono text-sm shadow-[0_0_8px_rgba(6,182,212,0.3)]">
                      {selectedAgent.id.replace("HDT_", "")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white tracking-wide">
                          Human Digital Twin Profile — {selectedAgent.id}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
                          PROBABILITY_ASCENT: {(simulationResults.q1ToQ5MobilityRate * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-[11px] text-white/40 font-mono mt-0.5">
                        {selectedAgent.gender} // ORIGIN: <span className="text-white/80">Q{selectedAgent.originQuintile}</span> ➔ DESTINY: <span className="text-emerald-400">Q{selectedAgent.finalQuintile}</span> // DEGREE: <span className="text-white/80">{selectedAgent.highestDegree}</span> // WAGE: <span className="text-cyan-400">${selectedAgent.finalWage.toLocaleString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-white/40 uppercase text-[10px]">Select Target HDT:</span>
                    <select
                      value={selectedAgent.id}
                      onChange={(e) => {
                        const ag = simulationResults.agents.find((a) => a.id === e.target.value);
                        if (ag) setSelectedAgent(ag);
                      }}
                      className="bg-[#050608] border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                    >
                      {simulationResults.agents.slice(0, 30).map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.id} (Q{ag.originQuintile} ➔ Q{ag.finalQuintile}, ${ag.finalWage.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 5 Capital Layers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <div className="bg-white/5 p-3 rounded-lg border-l-2 border-cyan-500">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-white/70">1. Cap. Cognitivo</span>
                      <span className="text-cyan-400 font-mono font-bold">{selectedAgent.capital.cognitive.toFixed(1)} IQ</span>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono mb-2">Heckman Early Skill Multiplier</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full rounded-full shadow-[0_0_6px_#06b6d4]"
                        style={{ width: `${Math.min(100, (selectedAgent.capital.cognitive / 150) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/5 p-3 rounded-lg border-l-2 border-indigo-500">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-white/70">2. Cap. Humano</span>
                      <span className="text-indigo-400 font-mono font-bold">{selectedAgent.capital.human.toFixed(0)} Años Esc.</span>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono mb-2">Institutional Quality Proxy</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full shadow-[0_0_6px_#6366f1]"
                        style={{ width: `${Math.min(100, (selectedAgent.capital.human / 20) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/5 p-3 rounded-lg border-l-2 border-emerald-500">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-white/70">3. Cap. Social</span>
                      <span className="text-emerald-400 font-mono font-bold">{(selectedAgent.capital.social * 100).toFixed(0)}% Ties</span>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono mb-2">Granovetter Weak Ties Rank</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full shadow-[0_0_6px_#10b981]"
                        style={{ width: `${selectedAgent.capital.social * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/5 p-3 rounded-lg border-l-2 border-orange-500">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-white/70">4. Cap. Psicológico</span>
                      <span className="text-orange-400 font-mono font-bold">{(selectedAgent.capital.psychological * 100).toFixed(0)}% Grit</span>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono mb-2">CRRA Low Time Discounting</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-orange-500 h-full rounded-full shadow-[0_0_6px_#f97316]"
                        style={{ width: `${selectedAgent.capital.psychological * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/5 p-3 rounded-lg border-l-2 border-rose-500">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-white/70">5. Cap. Estructural</span>
                      <span className="text-rose-400 font-mono font-bold">{(selectedAgent.capital.structural * 100).toFixed(0)}% Barrio</span>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono mb-2">Chetty Spatial Opportunity</div>
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-full rounded-full shadow-[0_0_6px_#f43f5e]"
                        style={{ width: `${selectedAgent.capital.structural * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "policy_studio" && (
          <PolicyStudio
            currentCountry={currentCountry}
            activePolicy={activePolicy}
            simulationResults={simulationResults}
            onCountryChange={handleCountryChange}
            onPolicyChange={handlePolicyChange}
            onRunSimulation={handleExecuteSimulation}
            isSimulating={isSimulating}
          />
        )}

        {activeTab === "metrics" && (
          <MetricsView simulationResults={simulationResults} />
        )}

        {activeTab === "ethics" && (
          <EthicsAuditView simulationResults={simulationResults} />
        )}

        {activeTab === "benchmarks" && (
          <CountryBenchmarkView
            currentCountry={currentCountry}
            onSelectCountry={handleCountryChange}
          />
        )}

        {activeTab === "codebase" && <CodebaseExplorer />}

        {activeTab === "copilot" && (
          <GeminiCopilot simulationResults={simulationResults} />
        )}

        {activeTab === "reports" && (
          <ReportsView
            currentCountry={currentCountry}
            activePolicy={activePolicy}
            simulationResults={simulationResults}
          />
        )}
      </main>

      {/* Futuristic Command Footer */}
      <footer className="border-t border-white/10 bg-[#050608] py-2.5 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono text-white/40">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]"></span>
            <span>SYSTEM_READY // LATENCY: 14ms // RAY_CLUSTER: ACTIVE // NIDS_CALIBRATION: ONLINE</span>
          </div>
          <div className="flex items-center gap-4">
            <span>© 2026 Social Mobility Research Lab</span>
            <span>•</span>
            <span className="text-cyan-400">HDT_FRAMEWORK_CORE_v3.11</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
