"use client";

import { useEffect } from "react";

type RevealRoute = "about" | "home";

/** Adds progressive reveal and homepage story motion without owning page content. */
export default function RevealEffects({ route }: { route: RevealRoute }) {
  useEffect(() => {
    const root = document.querySelector(
      `.route-${route}`,
    ) as HTMLElement | null;
    if (!root) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveals = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    let revealObserver: IntersectionObserver | undefined;

    if (!reducedMotion.matches && "IntersectionObserver" in window) {
      root.classList.add("motion-ready");
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("shown");
            revealObserver?.unobserve(entry.target);
          });
        },
        { threshold: 0.055, rootMargin: "0px 0px 15px 0px" },
      );
      reveals.forEach((element) => revealObserver?.observe(element));
    } else {
      reveals.forEach((element) => element.classList.add("shown"));
    }

    const process = root.querySelector("#process-track");
    let processObserver: IntersectionObserver | undefined;
    if (process) {
      if (!reducedMotion.matches && "IntersectionObserver" in window) {
        processObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              process.classList.add("is-active");
              processObserver?.disconnect();
            });
          },
          { threshold: 0.23 },
        );
        processObserver.observe(process);
      } else {
        process.classList.add("is-active");
      }
    }

    // About has reveal observers but no homepage scroll-story.
    const story =
      route === "home"
        ? root.querySelector<HTMLElement>("[data-scroll-story]")
        : null;
    const hero = story ? root.querySelector<HTMLElement>(".hero") : null;
    const narrowViewport = window.matchMedia("(max-width: 870px)");
    let frame = 0;
    const chapters = story
      ? [...story.querySelectorAll("[data-story-chapter]")]
      : [];
    const current = story?.querySelector(".story-progress-current");
    let lastChapter = -1;
    const write = (element: HTMLElement, name: string, value: number) => {
      const next = value.toFixed(3);
      if (element.style.getPropertyValue(name) !== next)
        element.style.setProperty(name, next);
    };
    const clamp = (value: number) => Math.max(0, Math.min(1, value));

    function updateStory() {
      frame = 0;
      if (!story || !hero) return;
      if (narrowViewport.matches || reducedMotion.matches) {
        if (hero.style.getPropertyValue("--hero-p"))
          hero.style.removeProperty("--hero-p");
        return;
      }

      const viewportHeight = window.innerHeight;
      const heroProgress = clamp(
        (window.scrollY - hero.offsetTop) / Math.max(hero.offsetHeight, 1),
      );

      const rect = story.getBoundingClientRect();
      const range = Math.max(story.offsetHeight - viewportHeight, 1);
      const progress = clamp(-rect.top / range);
      const firstStage = clamp((0.38 - progress) / 0.16);
      const secondStage =
        clamp((progress - 0.2) / 0.18) * clamp((0.82 - progress) / 0.18);
      const thirdStage = clamp((progress - 0.63) / 0.21);

      // All geometry reads above precede DOM writes.
      write(hero, "--hero-p", heroProgress);
      write(story, "--story-progress", progress);
      write(story, "--stage-one", firstStage);
      write(story, "--stage-two", secondStage);
      write(story, "--stage-three", thirdStage);

      const activeChapter = progress < 0.33 ? 0 : progress < 0.74 ? 1 : 2;
      if (activeChapter !== lastChapter) {
        chapters.forEach((element, index) =>
          element.classList.toggle("is-active", index === activeChapter),
        );
        if (current)
          current.textContent = `${String(activeChapter + 1).padStart(2, "0")} / 03`;
        lastChapter = activeChapter;
      }
    }

    const scheduleStoryUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateStory);
    };

    if (story && hero) {
      window.addEventListener("scroll", scheduleStoryUpdate, { passive: true });
      window.addEventListener("resize", scheduleStoryUpdate, { passive: true });
      scheduleStoryUpdate();
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      revealObserver?.disconnect();
      processObserver?.disconnect();
      window.removeEventListener("scroll", scheduleStoryUpdate);
      window.removeEventListener("resize", scheduleStoryUpdate);
    };
  }, [route]);

  return null;
}
