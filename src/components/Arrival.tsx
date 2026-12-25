import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FaFilePdf, FaGithub, FaLinkedinIn } from "react-icons/fa6";

import portrait from "../assets/fayash-cutout.png";
import { resumeUrl } from "../data/contact";
import "./Arrival.css";

gsap.registerPlugin(useGSAP);

export default function Arrival() {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const timeline = gsap.timeline();

    timeline
      .from(".overlay-name", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      })
      .from(".overlay-portrait", {
        y: 50,
        opacity: 0,
        duration: 1.4,
        ease: "power3.out",
      }, "-=0.8")
      .from(".overlay-reveal", {
        y: 25,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
      }, "-=0.6");
  }, { scope: containerRef });

  return (
    <section
      className="arrival-overlay"
      id="home"
      ref={containerRef}
    >
      <header className="arrival-nav">
        <a className="wordmark" href="#home">
          Mohamed <span>Fayash</span>
        </a>

        <nav className="social-links">
          <a
            href="https://github.com/Fayash30"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <FaGithub size={20} />
          </a>

          <a
            href="https://www.linkedin.com/in/mohamedfayash/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <FaLinkedinIn size={20} />
          </a>
        </nav>
      </header>

      <div className="overlay-stage">
        <div className="overlay-orbits" aria-hidden="true" />

        <h1 className="overlay-name">
          Mohamed <span>Fayash</span>
        </h1>

        <div className="overlay-portrait-wrap">
          <img
            src={portrait}
            alt="Mohamed Fayash"
            className="overlay-portrait"
            fetchPriority="high"
          />
        </div>

        <div className="overlay-role overlay-reveal">
          <h2>
            AI & LLM
            <span>Engineer.</span>
          </h2>

          <div className="arrival-actions">
            <a href="#projects" className="arrival-cta">
              Explore my work
            </a>
            <a href={resumeUrl} className="arrival-resume" target="_blank" rel="noreferrer">
              <FaFilePdf size={15} aria-hidden="true" /> View resume
            </a>
          </div>
        </div>

        <div className="overlay-details overlay-reveal">
          <p className="overlay-tagline">
            Forging intelligence from code.
          </p>

          <p>
            Building intelligent systems that reason,
            retrieve and act.
          </p>

          <p className="overlay-status">
            Open to opportunities
          </p>
        </div>
      </div>
    </section>
  );
}

