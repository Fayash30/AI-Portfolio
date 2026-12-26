import Arrival from "./components/Arrival";
import NavigationDock from "./components/NavigationDock";
import SirByteAssistant from "./components/SirByteAssistant";
import ForgeFlow from "./components/ForgeFlow";
import { About, Projects, Experience, Skills, Contact } from "./components/PortfolioSections";

export default function App() {
  return (
    <>
      <main id="main-content">
        <Arrival />
        <ForgeFlow>
          <About />
          <Projects />
          <Experience />
          <Skills />
          <Contact />
        </ForgeFlow>
      </main>

      <NavigationDock />
      <SirByteAssistant size={145} />
    </>
  );
}
