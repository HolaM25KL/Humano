import React, { useState } from "react";
import { CountryCalibration, PolicyParams, SimulationResults } from "../types/simulation";
import { COUNTRY_CALIBRATIONS, PRESET_POLICIES } from "../services/simulationEngine";
import { Sliders, Zap, Award, Building2, Baby, MapPin, RefreshCw, Layers, TrendingDown, TrendingUp } from "lucide-react";

interface PolicyStudioProps {
  currentCountry: CountryCalibration;
  activePolicy: PolicyParams;
  simulationResults: SimulationResults;
  onCountryChange: (countryId: string) => void;
  onPolicyChange: (policy: PolicyParams) => void;
  onRunSimulation: () => void;
  isSimulating: boolean;
}

export const PolicyStudio: React.FC<PolicyStudioProps> = ({
  currentCountry,
  activePolicy,
  simulationResults,
  onCountryChange,
  onPolicyChange,
  onRunSimulation,
  isSimulating,
}) => {
  const [customParams, setCustomParams] = useState<PolicyParams>(activePolicy);

  const handlePresetSelect = (presetKey: string) => {
    const preset = PRESET_POLICIES[presetKey];
    if (preset) {
      setCustomParams(preset);
      onPolicyChange(preset);
    }
  };

  const handleSliderChange = (field: keyof PolicyParams, value: any) => {
    const updated = { ...customParams, [field]: value, id: "custom", name: "Escenario Personalizado" };
    setCustomParams(updated);
    onPolicyChange(updated);
  };

  return (
    <div id="policy-studio-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono">
      {/* Left Column: Country & Policy Scenario Selector */}
      <div className="lg:col-span-4 space-y-5 font-sans">
        {/* Country Profile Card */}
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
              <Building2 className="w-4 h-4 text-cyan-400" />
              Contexto Empírico Nacional
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              MICE_CALIBRATED
            </span>
          </div>

          <label className="block text-xs text-white/50 mb-1.5 font-mono">Seleccionar País y Encuesta Base:</label>
          <select
            id="country-selector-dropdown"
            value={currentCountry.id}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full bg-[#050608] border border-white/10 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500 transition"
          >
            {Object.values(COUNTRY_CALIBRATIONS).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
              <span className="text-white/40 block text-[10px] uppercase">Gini Histórico</span>
              <strong className="text-white text-sm font-mono">{currentCountry.baselineGini}</strong>
            </div>
            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
              <span className="text-white/40 block text-[10px] uppercase">IGE Histórico</span>
              <strong className="text-cyan-400 text-sm font-mono">{currentCountry.baselineIGE}</strong>
            </div>
            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
              <span className="text-white/40 block text-[10px] uppercase">Movilidad Q1 ➔ Q5</span>
              <strong className="text-emerald-400 text-sm font-mono">{(currentCountry.q1ToQ5Mobility * 100).toFixed(1)}%</strong>
            </div>
            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
              <span className="text-white/40 block text-[10px] uppercase">Brecha Género</span>
              <strong className="text-orange-400 text-sm font-mono">{(currentCountry.genderWageGap * 100).toFixed(0)}%</strong>
            </div>
          </div>
        </div>

        {/* Preset Scenarios Cards */}
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 mb-2 font-mono">
            <Layers className="w-4 h-4 text-emerald-400" />
            Escenarios de Política Contrafactual
          </h3>

          {Object.entries(PRESET_POLICIES).map(([key, policy]) => {
            const isSelected = activePolicy.id === policy.id;
            return (
              <button
                key={key}
                id={`policy-btn-${key}`}
                onClick={() => handlePresetSelect(key)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  isSelected
                    ? "bg-white/10 border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.2)] text-white"
                    : "bg-white/5 border-white/5 hover:border-white/10 text-white/70 hover:text-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white tracking-wide">{policy.name}</span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]"></span>
                  )}
                </div>
                <p className="text-[11px] text-white/40 mt-1 line-clamp-2 leading-relaxed font-sans">
                  {policy.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Live Policy Parameter Sandbox & Live Simulator Controls */}
      <div className="lg:col-span-8 space-y-5 font-sans">
        <div className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/5">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Laboratorio de Parámetros Estructurales
              </h2>
              <p className="text-xs text-white/40 mt-0.5">
                Ajusta las palancas de política pública en tiempo real para simular la respuesta de los agentes HDT.
              </p>
            </div>

            <button
              id="run-simulation-btn"
              onClick={onRunSimulation}
              disabled={isSimulating}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold tracking-wider rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.4)] transition disabled:opacity-40"
            >
              <RefreshCw className={`w-4 h-4 ${isSimulating ? "animate-spin" : ""}`} />
              {isSimulating ? "SIMULATING_HDTS..." : "RUN_SIMULATION (40 YRS)"}
            </button>
          </div>

          {/* Interactive Parameter Sliders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Education Access Expansion */}
            <div className="bg-white/5 p-3.5 rounded-lg border-l-2 border-cyan-500">
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-cyan-400" />
                  Expansión Educación Superior
                </label>
                <span className="text-xs font-mono font-bold text-cyan-400">
                  +{(customParams.educationAccess * 100).toFixed(0)}%
                </span>
              </div>
              <input
                id="slider-education-access"
                type="range"
                min={0}
                max={0.60}
                step={0.05}
                value={customParams.educationAccess}
                onChange={(e) => handleSliderChange("educationAccess", parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <span className="text-[10px] text-white/40 block mt-1 font-sans">
                Aumenta cupos universitarios y subsidia matrículas para deciles 1-3.
              </span>
            </div>

            {/* 2. Institutional Quality Boost */}
            <div className="bg-white/5 p-3.5 rounded-lg border-l-2 border-indigo-500">
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                  Calidad Institucional Pública
                </label>
                <span className="text-xs font-mono font-bold text-indigo-400">
                  +{(customParams.institutionalQuality * 100).toFixed(0)}%
                </span>
              </div>
              <input
                id="slider-institutional-quality"
                type="range"
                min={0}
                max={0.50}
                step={0.05}
                value={customParams.institutionalQuality}
                onChange={(e) => handleSliderChange("institutionalQuality", parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />
              <span className="text-[10px] text-white/40 block mt-1 font-sans">
                Equipamiento docente e infraestructura en colegios y universidades públicas.
              </span>
            </div>

            {/* 3. Inheritance Tax */}
            <div className="bg-white/5 p-3.5 rounded-lg border-l-2 border-orange-500">
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-orange-400" />
                  Impuesto a la Herencia (&gt;P90)
                </label>
                <span className="text-xs font-mono font-bold text-orange-400">
                  {(customParams.inheritanceTaxRate * 100).toFixed(0)}%
                </span>
              </div>
              <input
                id="slider-inheritance-tax"
                type="range"
                min={0}
                max={0.50}
                step={0.05}
                value={customParams.inheritanceTaxRate}
                onChange={(e) => handleSliderChange("inheritanceTaxRate", parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-400"
              />
              <span className="text-[10px] text-white/40 block mt-1 font-sans">
                Gravamen progresivo reasignado a fondos de becas y educación pública.
              </span>
            </div>

            {/* 4. Early Childhood (Heckman Curve) */}
            <div className="bg-white/5 p-3.5 rounded-lg border-l-2 border-emerald-500">
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Baby className="w-3.5 h-3.5 text-emerald-400" />
                  Intervención Primera Infancia (0-5)
                </label>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  +{(customParams.earlyChildhoodEffect * 100).toFixed(0)}%
                </span>
              </div>
              <input
                id="slider-early-childhood"
                type="range"
                min={0}
                max={0.60}
                step={0.05}
                value={customParams.earlyChildhoodEffect}
                onChange={(e) => handleSliderChange("earlyChildhoodEffect", parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
              <span className="text-[10px] text-white/40 block mt-1 font-sans">
                Nutrición materno-infantil, estimulación neurológica y guarderías de calidad.
              </span>
            </div>

            {/* 5. Spatial Desegregation */}
            <div className="bg-white/5 p-3.5 rounded-lg border-l-2 border-rose-500 md:col-span-2">
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs font-medium text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  Desegregación Residencial & Transporte
                </label>
                <span className="text-xs font-mono font-bold text-rose-400">
                  -{(customParams.segregationReduction * 100).toFixed(0)}% Segregación
                </span>
              </div>
              <input
                id="slider-segregation-reduction"
                type="range"
                min={0}
                max={0.80}
                step={0.05}
                value={customParams.segregationReduction}
                onChange={(e) => handleSliderChange("segregationReduction", parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-rose-400"
              />
              <span className="text-[10px] text-white/40 block mt-1 font-sans">
                Vouchers de vivienda mixta y reducción del tiempo de viaje a centros de empleo (Chetty Effect).
              </span>
            </div>
          </div>

          {/* Quick Real-Time Impact Summary Cards */}
          <div className="mt-6 pt-5 border-t border-white/5 grid grid-cols-3 gap-3 font-mono">
            <div className="bg-[#050608] p-3 rounded-lg border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block">IGE Proyectado</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-base font-bold text-white">
                  {simulationResults.estimatedIGE.toFixed(3)}
                </span>
                {simulationResults.estimatedIGE < currentCountry.baselineIGE ? (
                  <TrendingDown className="w-4 h-4 text-emerald-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <span className="text-[9px] text-white/30">
                Δ {(simulationResults.estimatedIGE - currentCountry.baselineIGE).toFixed(3)} vs Base
              </span>
            </div>

            <div className="bg-[#050608] p-3 rounded-lg border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block">Movilidad Q1 ➔ Q5</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-base font-bold text-emerald-400">
                  {(simulationResults.q1ToQ5MobilityRate * 100).toFixed(1)}%
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-[9px] text-white/30">
                vs {(currentCountry.q1ToQ5Mobility * 100).toFixed(1)}% histórico
              </span>
            </div>

            <div className="bg-[#050608] p-3 rounded-lg border border-white/10">
              <span className="text-[10px] text-white/40 uppercase block">Índice Gini</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-base font-bold text-white">
                  {simulationResults.estimatedGini.toFixed(3)}
                </span>
                {simulationResults.estimatedGini < currentCountry.baselineGini ? (
                  <TrendingDown className="w-4 h-4 text-emerald-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <span className="text-[9px] text-white/30">
                Δ {(simulationResults.estimatedGini - currentCountry.baselineGini).toFixed(3)} vs Base
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
