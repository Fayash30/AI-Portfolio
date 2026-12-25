import Arrival from "./components/Arrival";
import NavigationDock from "./components/NavigationDock";
import SirByteDock from "./components/SirByteDock";

export default function App() {
  return (
    <>
      <main>
        <Arrival />

        <section id="about" className="portfolio-section">
          <h2>About Me</h2>
        </section>

        <section id="projects" className="portfolio-section">
          <h2>Selected Work</h2>
          <p>Astrix · AgentGate · DocMind · ResumeMatch AI</p>
        </section>

        <section id="experience" className="portfolio-section">
          <h2>Experience</h2>
        </section>

        <section id="skills" className="portfolio-section">
          <h2>Technical Skills</h2>
        </section>

        <section id="contact" className="portfolio-section">
          <h2>Let's Connect</h2>
        </section>
      </main>

      <NavigationDock />
      <SirByteDock size={115} />
    </>
  );
}