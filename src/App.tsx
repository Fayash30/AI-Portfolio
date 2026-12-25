import Arrival from "./components/Arrival";
import SirByteDock from "./components/SirByteDock";

export default function App() {
  return (
    <>
      <Arrival />

      <section
        id="projects"
        style={{
          padding: "80px 5%",
          minHeight: "50vh",
        }}
      >
        <h2>Selected Work</h2>
        <p>
          Astrix · AgentGate · DocMind · ResumeMatch AI
        </p>
      </section>

      <SirByteDock size={115} />
    </>
  );
}
