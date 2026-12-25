import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FaBrain, FaCode, FaCodeBranch, FaDatabase, FaDocker, FaFlask,
  FaGitAlt, FaHtml5, FaJava, FaJs, FaMagnifyingGlass, FaNetworkWired,
  FaNodeJs, FaPython, FaRobot, FaServer, FaShieldHalved,
} from "react-icons/fa6";
import {
  SiFastapi, SiGooglegemini, SiLangchain, SiLanggraph, SiPostgresql,
  SiPostman, SiReact, SiScikitlearn, SiSqlite, SiTensorflow, SiVite,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { skillGroups } from "../data/portfolio";
import "./Arsenal.css";

const categoryIcons = {
  code: FaCode,
  agent: FaBrain,
  evaluate: FaMagnifyingGlass,
  server: FaServer,
};

const skillIcons: Record<string, IconType> = {
  Python: FaPython,
  SQL: FaDatabase,
  "Java (intermediate)": FaJava,
  JavaScript: FaJs,
  "HTML / CSS": FaHtml5,
  LangGraph: SiLanggraph,
  LangChain: SiLangchain,
  RAG: FaNetworkWired,
  Pinecone: FaDatabase,
  ChromaDB: FaDatabase,
  FAISS: FaDatabase,
  Embeddings: FaNetworkWired,
  Gemini: SiGooglegemini,
  Groq: FaRobot,
  "Prompt engineering": FaCodeBranch,
  SFT: FaBrain,
  RLHF: FaBrain,
  "LLM evaluation": FaMagnifyingGlass,
  LangSmith: FaMagnifyingGlass,
  Guardrails: FaShieldHalved,
  "Scikit-learn": SiScikitlearn,
  TensorFlow: SiTensorflow,
  FastAPI: SiFastapi,
  React: SiReact,
  Vite: SiVite,
  "REST APIs": FaServer,
  PostgreSQL: SiPostgresql,
  SQLite: SiSqlite,
  Git: FaGitAlt,
  Pytest: FaFlask,
  "Node.js": FaNodeJs,
  Docker: FaDocker,
  Postman: SiPostman,
};

type SkillGroup = (typeof skillGroups)[number];

export default function Arsenal() {
  const [active, setActive] = useState<SkillGroup>(skillGroups[1]);
  const [visible, setVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const ActiveIcon = categoryIcons[active.icon];

  // Pause ambient movement when the Arsenal is not on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [active.icon]);

  function moveSpotlight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      className={`arsenal-console ${visible ? "arsenal-visible" : ""}`}
      ref={stageRef}
      data-forge-content
    >
      <div className="arsenal-chart">
        <div className="arsenal-map" role="group" aria-label="Select a skill category">
          <div className="arsenal-grid" aria-hidden="true" />
          <div className="arsenal-orbit arsenal-orbit-outer" aria-hidden="true" />
          <div className="arsenal-orbit arsenal-orbit-middle" aria-hidden="true" />
          <div className="arsenal-orbit arsenal-orbit-inner" aria-hidden="true" />
          <div className="arsenal-rotor" aria-hidden="true"><i /><i /><i /></div>

          {skillGroups.map((group, index) => {
            const Icon = categoryIcons[group.icon];
            const isActive = group.icon === active.icon;
            return (
              <div key={group.icon}>
                <span
                  className={`arsenal-ray arsenal-ray-${index} ${isActive ? "is-active" : ""}`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className={`arsenal-node arsenal-node-${index} ${isActive ? "is-active" : ""}`}
                  aria-pressed={isActive}
                  aria-controls="arsenal-detail"
                  aria-label={group.title}
                  onClick={() => setActive(group)}
                >
                  <span className="arsenal-node-icon"><Icon aria-hidden="true" /></span>
                  <span className="arsenal-node-label">{group.shortLabel}</span>
                </button>
              </div>
            );
          })}

          <div className="arsenal-core" aria-hidden="true">
            <div className="arsenal-core-halo" />
            <div className="arsenal-core-face" key={active.icon}>
              <ActiveIcon />
            </div>
            <div className="arsenal-core-ring" />
          </div>
        </div>
        <p className="arsenal-instruction">Select a category to explore the stack.</p>
      </div>

      <div
        className="arsenal-panel"
        id="arsenal-detail"
        aria-live="polite"
        onPointerMove={moveSpotlight}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--spot-x");
          event.currentTarget.style.removeProperty("--spot-y");
        }}
      >
        <div className="arsenal-panel-content" key={active.icon}>
          <header className="arsenal-panel-header">
            <div className="arsenal-panel-icon"><ActiveIcon aria-hidden="true" /></div>
            <div>
              <h3>{active.title}</h3>
              <p>{active.description}</p>
            </div>
            <span className="arsenal-count">{active.skills.length} tools</span>
          </header>
          <ul className="arsenal-tools" aria-label={active.title}>
            {active.skills.map((skill, index) => {
              const Icon = skillIcons[skill] ?? FaCode;
              return (
                <li className="arsenal-tool" key={skill} style={{ "--order": index } as CSSProperties}>
                  <Icon aria-hidden="true" />
                  <span>{skill}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
