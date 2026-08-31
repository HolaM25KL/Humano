# Social Mobility Simulator (HDT-ABM-RL)

**Social Mobility Simulator** es una aplicación web de investigación que combina **Human Digital Twins (HDT)**, **Agent-Based Modeling (ABM)** y **Multi-Agent Deep Reinforcement Learning** para simular trayectorias de movilidad social intergeneracional y evaluar contrafactuales de política pública en sociedades con alta desigualdad (Sudáfrica, Brasil, India y una referencia OCDE).

> **Nota de arquitectura:** el repositorio contiene **dos subsistemas independientes**:
>
> 1. La **aplicación web** (React + TypeScript), con su propio motor de simulación que corre en el navegador. Es lo que ve y usa el usuario final.
> 2. Un **framework de investigación en Python** (`social_mobility_simulator/`), más riguroso (Mesa, Gymnasium, PyTorch), pensado para uso vía CLI/notebooks. **No está conectado a la app web en tiempo de ejecución**; su código se muestra como referencia dentro de la pestaña "Código & Notebooks" de la interfaz.

---

## 🏛️ Arquitectura

```
NAVEGADOR (React 19 + TS + Vite 6 + Tailwind 4)
  App.tsx — 8 pestañas, estado global
   ├─ ThreeExplorer3D.tsx     Explorador 3D WebGL (three.js)
   ├─ PolicyStudio.tsx        País + sliders de política
   ├─ MetricsView.tsx         Métricas y curva de Gatsby (Recharts)
   ├─ EthicsAuditView.tsx     Auditoría de fairness / XAI
   ├─ CountryBenchmarkView.tsx  Validación de hechos estilizados
   ├─ CodebaseExplorer.tsx    Visor del código Python de referencia
   ├─ GeminiCopilot.tsx       Copiloto conversacional (Gemini)
   └─ ReportsView.tsx         Exporta PDF / Word / Excel
  services/simulationEngine.ts  ← motor de simulación real (TypeScript)
        │
        │ fetch("/api/...")
        ▼
SERVIDOR (Node.js + Express) — server.ts
   • GET  /api/health
   • GET  /api/calibration/countries
   • POST /api/copilot        → Gemini API (con fallback econométrico local)
   • POST /api/ethics/audit   → reporte de fairness

social_mobility_simulator/   (paquete Python standalone, no invocado por la app)
   Mesa + Gymnasium + PyTorch + NetworkX + SHAP + statsmodels
```

---

## 🚀 Ejecutar localmente (aplicación web)

**Prerrequisito:** Node.js.

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar la clave de Gemini en .env
echo 'GEMINI_API_KEY="tu_api_key"' > .env
# Sin esta clave, el copiloto de IA sigue funcionando con un
# análisis econométrico generado localmente como respaldo.

# 3. Levantar el servidor de desarrollo
npm run dev
```

Otros scripts disponibles (`package.json`):

| Script            | Qué hace                                                                        |
| ----------------- | ------------------------------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo (`tsx server.ts` + middleware de Vite / HMR)             |
| `npm run build`   | Compila el frontend (`vite build`) y empaqueta el backend (`esbuild`) a `dist/` |
| `npm run start`   | Sirve la build de producción (`node dist/server.cjs`)                           |
| `npm run preview` | Vista previa de la build con `vite preview`                                     |
| `npm run lint`    | Chequeo de tipos (`tsc --noEmit`)                                               |
| `npm run clean`   | Elimina `dist/` y `server.js`                                                   |

## 🚀 Ejecutar localmente (framework Python)

**Prerrequisito:** Python 3.11+.

```bash
pip install -r social_mobility_simulator/requirements.txt

# Suite de pruebas
pytest social_mobility_simulator/tests/ -v

# Simulación base para Sudáfrica
python -m social_mobility_simulator.src.environment.social_mobility_env \
    --country south_africa --agents 1000 --years 40
```

---

## 🔑 Variables de entorno

| Variable         | Descripción                                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Clave de la API de Gemini para el Copiloto AI. Si falta, `/api/copilot` responde con un análisis econométrico de respaldo generado en el propio servidor (no falla). |
| `APP_URL`        | URL pública donde se aloja la app (inyectada automáticamente en entornos como AI Studio / Cloud Run).                                                                |

Ver `.env.example` para la plantilla.

---

## 🧩 Funcionalidades principales (pestañas de la app)

| Pestaña                   | Descripción                                                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Explorador 3D WebGL**   | Visualización interactiva en three.js con 4 modos: líneas de vida, hiper-espacio de capital HDT, red social 3D y curva de Gatsby 3D.                                                                     |
| **Simulador & Políticas** | Selector de país/encuesta base y sliders para 5 parámetros de política (acceso a educación, calidad institucional, impuesto a la herencia, primera infancia, desegregación), con 5 presets de escenario. |
| **Métricas & Gatsby**     | IGE, Gini, matriz de transición 5×5, curva de Great Gatsby comparada con 9 países de referencia y descomposición de canales causales.                                                                    |
| **Auditoría Ética & XAI** | Métricas de fairness (paridad demográfica, impacto dispar, equalized odds), valores SHAP y descarga de un reporte de Evaluación de Impacto Ético (EIA) en JSON.                                          |
| **Calibración Empírica**  | Contraste de "hechos estilizados" del modelo contra la literatura académica (Chetty, Heckman, Granovetter, Piketty).                                                                                     |
| **Código & Notebooks**    | Explorador de solo lectura del framework Python de referencia.                                                                                                                                           |
| **Copiloto AI (Gemini)**  | Chat que analiza la simulación activa usando Gemini, con respaldo econométrico local si la API no está disponible.                                                                                       |
| **Reportes**              | Exportación de resultados en PDF, Word y Excel directamente desde el navegador.                                                                                                                          |

---

## 🔬 Fundamentos científicos

1. **Capital cognitivo y humano** — Heckman (2006), tecnología de formación de habilidades con complementariedad dinámica.
2. **Capital social y redes** — Granovetter (1973), la fuerza de los lazos débiles ("weak ties") en la transmisión de referencias laborales.
3. **Fricción espacial y de vecindario** — Chetty & Hendren (2018), gradientes causales de exposición al vecindario.
4. **Dinámica de la Curva de Gatsby** — Corak (2013) y Stiglitz (2012), relación entre desigualdad transversal y persistencia intergeneracional.

Datos de calibración: National Income Dynamics Study (Sudáfrica), Pesquisa de Orçamentos Familiares (Brasil), India Human Development Survey (India), y World Bank GDIM / OECD Social Mobility Metrics como referencia.

---

## 📁 Estructura del repositorio

```
HUMAN/
├── index.html
├── server.ts                    Servidor Express + endpoints API + Gemini
├── vite.config.ts
├── tsconfig.json
├── package.json / bun.lock
├── .env.example
├── src/
│   ├── main.tsx
│   ├── App.tsx                  Layout raíz y navegación
│   ├── types/simulation.ts      Tipos del dominio
│   ├── services/simulationEngine.ts   Motor de simulación
│   └── components/              8 componentes de pestaña (ver tabla arriba)
└── social_mobility_simulator/    Framework Python de investigación
    ├── src/agents/               Agente HDT, capas de capital, motor RL
    ├── src/environment/          Entorno tipo Gymnasium
    ├── src/networks/             Redes familiares, de pares, laborales
    ├── src/calibration/          Carga de datos, MICE, calibración MSM
    ├── src/policies/             5 escenarios de política pública
    ├── src/metrics/              IGE, Gini, matrices de transición
    ├── src/ethics/               Auditoría de fairness e impacto ético
    ├── src/visualization/        Dashboards, exportador 3D, reportes
    ├── configs/                  Configuración YAML por país
    ├── tests/                    Suite de pruebas (pytest)
    └── requirements.txt
```

Para el detalle módulo por módulo (incluyendo las ecuaciones estructurales del motor de simulación), ver `social_mobility_simulator/docs/README.md` y el documento de documentación técnica completa del proyecto.

---

## ⚠️ Alcance y limitaciones

- El motor de simulación del frontend (`simulationEngine.ts`) usa `Math.random()` sin semilla fija: cada corrida da resultados ligeramente distintos (no reproducibles exactamente). El framework Python sí usa semilla determinista.
- Los datos de calibración por país son valores fijos embebidos en el código (no se leen desde archivos de encuesta reales en tiempo de ejecución).
- Este sistema está diseñado exclusivamente para **evaluación de políticas macroestructurales**. Su documentación de ética explícitamente prohíbe su uso para scoring crediticio o social a nivel individual.

---

© 2026 Social Mobility Research Lab — HDT_FRAMEWORK_CORE_v3.11
