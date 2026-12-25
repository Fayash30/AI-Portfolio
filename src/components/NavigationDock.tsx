import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

import {
  FaHouse,
  FaUser,
  FaLayerGroup,
  FaBriefcase,
  FaCode,
  FaEnvelope,
} from "react-icons/fa6";

import "./NavigationDock.css";

const navigation = [
  { id: "home", label: "Home", icon: FaHouse },
  { id: "about", label: "About", icon: FaUser },
  { id: "projects", label: "Projects", icon: FaLayerGroup },
  { id: "experience", label: "Experience", icon: FaBriefcase },
  { id: "skills", label: "Skills", icon: FaCode },
  { id: "contact", label: "Contact", icon: FaEnvelope },
];

export default function NavigationDock() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    let frame = 0;

    const updateActiveSection = () => {
      const threshold = window.innerHeight * 0.4;
      let current = "home";

      for (const item of navigation) {
        const section = document.getElementById(item.id);

        if (
          section &&
          section.getBoundingClientRect().top <= threshold
        ) {
          current = item.id;
        }
      }

      const pageHeight = document.documentElement.scrollHeight;

      if (
        pageHeight > window.innerHeight &&
        window.scrollY + window.innerHeight >= pageHeight - 4
      ) {
        current = navigation[navigation.length - 1].id;
      }

      setActiveSection(current);
    };

    const handleScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const activeIndex = Math.max(
    0,
    navigation.findIndex(
      (item) => item.id === activeSection
    )
  );

  return (
    <nav
      className="navigation-dock"
      aria-label="Portfolio navigation"
      style={
        {
          "--active-index": activeIndex,
          "--nav-count": navigation.length,
        } as CSSProperties
      }
    >
      {navigation.map(({ id, label, icon: Icon }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`dock-link ${
            activeSection === id ? "active" : ""
          }`}
          aria-current={
            activeSection === id ? "location" : undefined
          }
        >
          <Icon size={18} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}