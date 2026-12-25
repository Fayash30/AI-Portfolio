import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";

import portrait from "../assets/fayash-portrait.png";
import "./Arrival.css";

gsap.registerPlugin(useGSAP);

export default function Arrival() {
  const arrivalRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    gsap.from(".arrival-reveal", {
      y: 35,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: "power3.out",
    });

    gsap.from(".portrait-stage", {
      opacity: 0,
      scale: 0.96,
      duration: 1.6,
      ease: "power2.out",
    });
  }, { scope: arrivalRef });

  return (
    <section className="arrival" id="home" ref={arrivalRef}>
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

      <div className="arrival-layout">
        <div className="arrival-intro">
          <p className="arrival-eyebrow arrival-reveal">
            HELLO, WORLD. I'M
          </p>

          <h1 className="arrival-name arrival-reveal">
            Mohamed
            <span>Fayash.</span>
          </h1>

          <a
            href="#projects"
            className="arrival-cta arrival-reveal"
          >
            Explore my work
          </a>
        </div>

        <div className="portrait-stage">
          <div className="portrait-frame">
            <img
              src={portrait}
              alt="Portrait of Mohamed Fayash"
              className="arrival-portrait"
              fetchPriority="high"
            />
          </div>

          <div className="neural-core" aria-hidden="true">
            <span />
            <span />
            <span />
            <i />
          </div>
        </div>

        <div className="arrival-description">
          <h2 className="arrival-reveal">
            AI & LLM
            <span>Engineer.</span>
          </h2>

          <p className="arrival-reveal">
            Building intelligent systems that
            reason, retrieve and act.
          </p>

          <p className="arrival-status arrival-reveal">
            Open to opportunities
          </p>
        </div>
      </div>
    </section>
  );
}