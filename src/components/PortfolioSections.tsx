import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ReactNode } from "react";
import {
  FaArrowDown,
  FaArrowRight,
  FaArrowUp,
  FaArrowUpRightFromSquare,
  FaBrain,
  FaBriefcase,
  FaCode,
  FaCodeBranch,
  FaDatabase,
  FaExpand,
  FaGithub,
  FaGraduationCap,
  FaLinkedinIn,
  FaLocationDot,
  FaMagnifyingGlass,
  FaServer,
  FaShieldHalved,
  FaXmark,
} from "react-icons/fa6";
import { projects, focusAreas, skillGroups } from "../data/portfolio";
import "./PortfolioSections.css";

type SectionProps = {
  id: string;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

function PortfolioSection({
  id,
  title,
  description,
  className = "",
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`portfolio-section forge-section ${className}`}
      aria-labelledby={`${id}-heading`}
    >
      <div className="forge-section-inner">
        <header className="forge-section-header">
          <h2 id={`${id}-heading`} data-forge-reveal>
            {title}
          </h2>
          {description && <p>{description}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

const focusIcons = {
  build: FaCodeBranch,
  evaluate: FaMagnifyingGlass,
  safeguard: FaShieldHalved,
};

export function About() {
  const [focus, setFocus] = useState<(typeof focusAreas)[number]>(
    focusAreas[0]
  );
  const FocusIcon = focusIcons[focus.icon];

  return (
    <PortfolioSection id="about" title="The Engineer." className="about-section">
      <div className="about-composition">
        <div className="about-story" data-forge-content>
          <h3>
            From writing code to <em>engineering intelligence.</em>
          </h3>
          <p className="about-lead">
            I'm Mohamed Fayash, an AI and LLM engineer who cares equally about
            what intelligent systems can do and how we know they work.
          </p>
          <p>
            My journey began in full-stack development and evolved into LLM training
            and evaluation at Turing. Working with supervised fine-tuning, RLHF,
            reasoning and agentic workflows gave me a practical understanding of
            model behavior.
          </p>
          <p>
            Today, I bring that perspective into building retrieval-augmented
            generation systems, autonomous agents and AI applications with
            meaningful evaluation and reliable controls.
          </p>
          <div className="about-facts">
            <span><FaLocationDot aria-hidden="true" /> Tamil Nadu, India</span>
            <span><FaGraduationCap aria-hidden="true" /> B.Tech, Information Technology</span>
          </div>
          <a className="forge-text-link" href="#projects">
            See what I've built <FaArrowDown aria-hidden="true" size={13} />
          </a>
        </div>

        <div className="about-focus" data-forge-content>
          <div className="focus-tabs" role="group" aria-label="Engineering focus">
            {focusAreas.map((area) => {
              const Icon = focusIcons[area.icon];
              return (
                <button
                  key={area.icon}
                  type="button"
                  aria-pressed={focus.icon === area.icon}
                  aria-controls="focus-detail"
                  className={focus.icon === area.icon ? "is-active" : ""}
                  onClick={() => setFocus(area)}
                >
                  <Icon aria-hidden="true" />
                  <span>{area.title}</span>
                </button>
              );
            })}
          </div>
          <div className="focus-detail" id="focus-detail" aria-live="polite">
            <div className="focus-emblem" aria-hidden="true">
              <div className="focus-orbit focus-orbit-one" />
              <div className="focus-orbit focus-orbit-two" />
              <div className="focus-orbit focus-orbit-three" />
              <FocusIcon />
            </div>
            <div className="focus-copy" key={focus.icon}>
              <h4>{focus.subject}</h4>
              <p>{focus.description}</p>
            </div>
          </div>
        </div>
      </div>
    </PortfolioSection>
  );
}

export function Projects() {
  const [selected, setSelected] = useState(projects[0]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [selected.id]);

  return (
    <PortfolioSection
      id="projects"
      title="The Forge."
      description="Selected work — intelligent systems built around real problems, not just prompts."
      className="projects-section"
    >
      <div className="project-selector" role="group" aria-label="Select project" data-forge-content>
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            className={`project-choice ${selected.id === project.id ? "is-active" : ""}`}
            aria-pressed={selected.id === project.id}
            aria-controls="selected-project"
            onClick={() => setSelected(project)}
          >
            <span className="project-choice-category">{project.category}</span>
            <strong>{project.name}</strong>
            <FaArrowRight className="project-choice-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>

      <article id="selected-project" className="project-panel" data-forge-content aria-label={selected.name}>
        <div className="project-panel-content" key={selected.id}>
          <div className="project-top">
            <div className="project-intro">
              <p className="project-category">{selected.category}</p>
              <h3>{selected.name}</h3>
              <p className="project-subtitle">{selected.subtitle}</p>
              <p className="project-problem">{selected.problem}</p>

              <div className="project-proof">
                <strong>{selected.proof}</strong>
                <span>{selected.proofLabel}</span>
              </div>

              <div className="project-actions">
                {selected.repository && (
                  <a className="forge-outline-link" href={selected.repository} target="_blank" rel="noreferrer">
                    <FaGithub aria-hidden="true" /> Source code
                    <FaArrowUpRightFromSquare aria-hidden="true" size={12} />
                  </a>
                )}
                {selected.demo && (
                  <a className="forge-solid-link" href={selected.demo} target="_blank" rel="noreferrer">
                    Live demo <FaArrowUpRightFromSquare aria-hidden="true" size={12} />
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              className="project-preview"
              aria-label={`Enlarge ${selected.name} product screenshot`}
              onClick={() => dialogRef.current?.showModal()}
            >
              <div className="preview-bar" aria-hidden="true">
                <span className="preview-dots"><i /><i /><i /></span>
                <span>{selected.name}</span>
                <FaExpand />
              </div>
              <img src={selected.image} alt={selected.imageAlt} loading="lazy" />
              <span className="preview-caption">
                Product screenshot <FaExpand aria-hidden="true" size={12} />
              </span>
            </button>
          </div>

          <div className="project-technical">
            <div>
              <h4>How it works</h4>
              <p>{selected.approach}</p>
              <ol className="architecture-flow">
                {selected.flow.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
            <div>
              <h4>Engineering highlights</h4>
              <ul className="project-features">
                {selected.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <div className="technology-tags" aria-label="Technology stack">
                {selected.stack.map((tech) => <span key={tech}>{tech}</span>)}
              </div>
            </div>
          </div>
        </div>
      </article>

      <dialog
        ref={dialogRef}
        className="project-dialog"
        aria-labelledby="project-preview-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="project-dialog-inner">
          <div className="project-dialog-header">
            <h3 id="project-preview-title">{selected.name} — product screenshot</h3>
            <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close screenshot">
              <FaXmark aria-hidden="true" />
            </button>
          </div>
          <img src={selected.image} alt={selected.imageAlt} />
        </div>
      </dialog>
    </PortfolioSection>
  );
}

export function Experience() {
  return (
    <PortfolioSection
      id="experience"
      title="The Journey."
      description="Professional experience that informs how I build AI systems."
      className="experience-section"
    >
      <div className="experience-layout">
        <aside className="experience-summary" data-forge-content>
          <div className="experience-symbol"><FaBriefcase aria-hidden="true" /></div>
          <h3>Turing</h3>
          <p className="experience-total">2+ <span>years</span></p>
          <p>LLM training, evaluation and quality assurance, including internship experience.</p>
          <div className="experience-context">
            <span className="experience-dot" aria-hidden="true" /> Internship → Full-time → QA review
          </div>
        </aside>
        <div className="experience-timeline" data-forge-content>
          <article className="experience-entry">
            <div className="experience-node" aria-hidden="true" />
            <span className="experience-stage">Quality assurance & delivery</span>
            <h3>QA Reviewer / Delivery Data Analyst</h3>
            <p>Reviewed LLM training and evaluation deliverables against structured guidelines, provided actionable feedback, and supported consistency across complex agentic tasks.</p>
            <div className="technology-tags">
              <span>Quality review</span><span>Feedback loops</span><span>Agentic evaluation</span>
            </div>
          </article>
          <article className="experience-entry">
            <div className="experience-node" aria-hidden="true" />
            <span className="experience-stage">LLM training & evaluation</span>
            <h3>LLM Annotator</h3>
            <p>Created and evaluated supervised fine-tuning and RLHF data, assessing code generation, multi-turn reasoning, instruction-following and tool-use behavior.</p>
            <div className="technology-tags">
              <span>SFT</span><span>RLHF</span><span>Reasoning</span><span>Steerability</span>
            </div>
          </article>
          <article className="experience-entry education-entry">
            <div className="experience-node" aria-hidden="true" />
            <span className="experience-stage">Education · course completed 2025</span>
            <h3>B.Tech — Information Technology</h3>
            <p>Karpagam Institute of Technology, Coimbatore.</p>
          </article>
        </div>
      </div>
    </PortfolioSection>
  );
}

const skillIcons = {
  code: FaCode,
  agent: FaBrain,
  evaluate: FaMagnifyingGlass,
  server: FaServer,
};

export function Skills() {
  return (
    <PortfolioSection
      id="skills"
      title="The Arsenal."
      description="The tools I use to design, evaluate and deliver AI-powered applications."
      className="skills-section"
    >
      <div className="skills-grid" data-forge-content>
        {skillGroups.map((group) => {
          const Icon = skillIcons[group.icon];
          return (
            <article className="skill-group" key={group.title}>
              <div className="skill-group-icon"><Icon aria-hidden="true" /></div>
              <div className="skill-group-copy">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <div className="skill-tags" aria-label={group.title}>
                {group.skills.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </article>
          );
        })}
      </div>
      <div className="skills-workflow" data-forge-content>
        <div><FaDatabase aria-hidden="true" /><span>Data & retrieval</span></div>
        <FaArrowRight className="workflow-arrow" aria-hidden="true" />
        <div><FaBrain aria-hidden="true" /><span>Agents & reasoning</span></div>
        <FaArrowRight className="workflow-arrow" aria-hidden="true" />
        <div><FaShieldHalved aria-hidden="true" /><span>Evaluation & controls</span></div>
        <FaArrowRight className="workflow-arrow" aria-hidden="true" />
        <div><FaServer aria-hidden="true" /><span>Application delivery</span></div>
      </div>
    </PortfolioSection>
  );
}

export function Contact() {
  return (
    <PortfolioSection id="contact" title="Let's Connect." className="contact-section">
      <div className="contact-composition" data-forge-content>
        <div className="contact-copy">
          <p className="contact-status"><span aria-hidden="true" /> Open to opportunities</p>
          <h3>Let's build something <em>intelligent.</em></h3>
          <p>I'm interested in AI engineering, LLM-powered products and agentic systems. If you're building something in that space, I'd love to hear from you.</p>
          <div className="contact-actions">
            <a href="https://www.linkedin.com/in/mohamedfayash/" className="forge-solid-link" target="_blank" rel="noreferrer">
              <FaLinkedinIn aria-hidden="true" /> Connect on LinkedIn
              <FaArrowUpRightFromSquare aria-hidden="true" size={13} />
            </a>
            <a href="https://github.com/Fayash30" className="forge-outline-link" target="_blank" rel="noreferrer">
              <FaGithub aria-hidden="true" /> GitHub
              <FaArrowUpRightFromSquare aria-hidden="true" size={13} />
            </a>
          </div>
        </div>
        <div className="contact-network" aria-hidden="true">
          <i /><i /><i /><i /><i />
          <div className="contact-network-center"><FaCodeBranch /></div>
        </div>
      </div>
      <footer className="portfolio-footer">
        <span>© {new Date().getFullYear()} Mohamed Fayash</span>
        <a href="#home">Back to top <FaArrowUp aria-hidden="true" size={12} /></a>
      </footer>
    </PortfolioSection>
  );
}
