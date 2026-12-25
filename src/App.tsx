import Arrival from "./components/Arrival";
import NavigationDock from "./components/NavigationDock";
import SirByteDock from "./components/SirByteDock";
import ForgeFlow from "./components/ForgeFlow";

export default function App() {
  return (
    <>
      <main>
        <Arrival />

        <ForgeFlow>
          <section id="about" className="portfolio-section">
            <h2 data-forge-reveal>About Me</h2>
          </section>

          <section id="projects" className="portfolio-section">
            <h2 data-forge-reveal>Selected Work</h2>
            <p>
              Astrix · AgentGate · DocMind · ResumeMatch AI
            </p>
          </section>

          <section id="experience" className="portfolio-section">
            <h2 data-forge-reveal>Experience</h2>
          </section>

          <section id="skills" className="portfolio-section">
            <h2 data-forge-reveal>Technical Skills</h2>
          </section>

          <section id="contact" className="portfolio-section">
            <h2 data-forge-reveal>Let's Connect</h2>
          </section>
        </ForgeFlow>
      </main>

      <NavigationDock />
      <SirByteDock size={115} />
    </>
  );
}