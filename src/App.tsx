import Arrival from "./components/Arrival";
import ArrivalOverlay from "./components/ArrivalOverlay";
import SirByteDock from "./components/SirByteDock";

export default function App() {
  const classic =
    new URLSearchParams(window.location.search)
      .get("arrival") === "classic";

  return (
    <>
      {classic ? <Arrival /> : <ArrivalOverlay />}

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