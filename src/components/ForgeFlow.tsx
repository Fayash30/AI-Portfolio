import { useRef } from "react";
import type { PropsWithChildren } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import "./ForgeFlow.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ForgeFlow({
  children,
}: PropsWithChildren) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = containerRef.current;

    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        // Scroll-linked Neural Core

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.8,
          },
        });

        timeline
          .to(
            ".forge-core-rotor",
            {
              rotation: 270,
              ease: "none",
            },
            0
          )
          .fromTo(
            ".forge-trail-fill",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
            },
            0
          )
          .to(
            ".forge-embers",
            {
              y: -100,
              ease: "none",
            },
            0
          );

        // Section ignition and heading reveals

        const sections =
          root.querySelectorAll<HTMLElement>(
            ".portfolio-section"
          );

        sections.forEach((section) => {
          const heading =
            section.querySelector("[data-forge-reveal]");

          const reveal = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              once: true,
            },
          });

          reveal.fromTo(
            section,
            { "--forge-ignition": 0 },
            {
              "--forge-ignition": 1,
              duration: 1,
              ease: "power3.out",
            }
          );

          section.querySelectorAll<HTMLElement>("[data-forge-content]").forEach((element) => {
            gsap.fromTo(
              element,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: element,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          });

          if (heading) {
            reveal.fromTo(
              heading,
              {
                clipPath: "inset(0 100% 0 0)",
                y: 12,
              },
              {
                clipPath: "inset(0 0% 0 0)",
                y: 0,
                duration: 0.9,
                ease: "power3.out",
              },
              "-=0.7"
            );
          }
        });
      }
    );

    return () => mm.revert();
  }, { scope: containerRef });

  return (
    <div className="forge-flow" ref={containerRef}>
      <div className="forge-atmosphere" aria-hidden="true">
        <div className="forge-viewport">

          <div className="forge-core">
            <div className="forge-core-glow" />

            <div className="forge-core-boundary" />

            <div className="forge-core-rotor">
              <span className="forge-orbit" />
              <span className="forge-orbit" />
              <span className="forge-orbit" />
            </div>

            <div className="forge-nucleus" />

            <div className="forge-embers">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} />
              ))}
            </div>
          </div>

          <div className="forge-trail">
            <div className="forge-trail-fill" />
          </div>

        </div>
      </div>

      {children}
    </div>
  );
}
