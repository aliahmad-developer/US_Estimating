"use client";

import { useEffect } from "react";

type RevealRoute = "about" | "home";

/** Adds progressive reveal and homepage story motion without owning page content. */
export default function RevealEffects({ route }: { route: RevealRoute }) {
  useEffect(() => {
    const root = document.querySelector(`.route-${route}`) as HTMLElement | null;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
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

    const story = root.querySelector<HTMLElement>("[data-scroll-story]");
    const hero = root.querySelector<HTMLElement>(".hero");
    const narrowViewport = window.matchMedia("(max-width: 870px)");
    let animationScheduled = false;
    const clamp = (value: number) => Math.max(0, Math.min(1, value));

    function updateStory() {
      animationScheduled = false;
      if (!story || !hero) return;
      if (narrowViewport.matches || reducedMotion.matches) {
        hero.style.removeProperty("--hero-p");
        return;
      }

      const viewportHeight = window.innerHeight;
      const heroProgress = clamp(
        (window.scrollY - hero.offsetTop) / Math.max(hero.offsetHeight, 1),
      );
      hero.style.setProperty("--hero-p", heroProgress.toFixed(3));

      const rect = story.getBoundingClientRect();
      const range = Math.max(story.offsetHeight - viewportHeight, 1);
      const progress = clamp(-rect.top / range);
      const firstStage = clamp((0.38 - progress) / 0.16);
      const secondStage =
        clamp((progress - 0.2) / 0.18) * clamp((0.82 - progress) / 0.18);
      const thirdStage = clamp((progress - 0.63) / 0.21);

      story.style.setProperty("--story-progress", progress.toFixed(3));
      story.style.setProperty("--stage-one", firstStage.toFixed(3));
      story.style.setProperty("--stage-two", secondStage.toFixed(3));
      story.style.setProperty("--stage-three", thirdStage.toFixed(3));

      const activeChapter = progress < 0.33 ? 0 : progress < 0.74 ? 1 : 2;
      story
        .querySelectorAll("[data-story-chapter]")
        .forEach((element, index) =>
          element.classList.toggle("is-active", index === activeChapter),
        );
      const current = story.querySelector(".story-progress-current");
      if (current) {
        current.textContent = `${String(activeChapter + 1).padStart(2, "0")} / 03`;
      }
    }

    const scheduleStoryUpdate = () => {
      if (animationScheduled) return;
      animationScheduled = true;
      window.requestAnimationFrame(updateStory);
    };

    if (story && hero) {
      window.addEventListener("scroll", scheduleStoryUpdate, { passive: true });
      window.addEventListener("resize", scheduleStoryUpdate, { passive: true });
      updateStory();
    }

    return () => {
      revealObserver?.disconnect();
      processObserver?.disconnect();
      window.removeEventListener("scroll", scheduleStoryUpdate);
      window.removeEventListener("resize", scheduleStoryUpdate);
    };
  }, [route]);

  return null;
}
