import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import ImageLoadingPlaceholder from "@/components/ui/image-loading-placeholder";

/**
 * App Router not-found page.
 * The grid deliberately matches the warm blueprint-paper treatment used by
 * the homepage. The illustration is a single, local, pre-compressed asset.
 */
export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate w-full overflow-hidden bg-[#f9f7f1] text-[#173b57]"
    >
      {/* Homepage-style blueprint paper; decorative layers never intercept taps. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: "#f9f7f1",
          backgroundImage: [
            "radial-gradient(ellipse at 75% 35%, rgba(221,234,241,.5), transparent 56%)",
            "linear-gradient(rgba(31,87,122,.065) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(31,87,122,.065) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "auto, 58px 58px, 58px 58px",
          backgroundPosition: "center",
        }}
      />

      <div className="shell-container relative z-10 mx-auto flex min-h-[calc(100svh-5.5rem)] w-full items-center py-10 sm:py-12 lg:py-14 xl:py-16">
        <div className="grid w-full min-w-0 items-center gap-9 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10 xl:gap-14">
          <section className="min-w-0 max-w-[620px]">
            <div className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.19em] text-[#2b668f] sm:text-xs">
              <span
                aria-hidden="true"
                className="h-[2px] w-8 shrink-0 bg-[#f18a2b] sm:w-10"
              />
              404 / Page not found
            </div>

            <h1 className="mt-5 max-w-[14ch] text-balance text-[clamp(2.5rem,4.7vw,4.65rem)] font-extrabold leading-[1.04] tracking-[-0.045em] text-[#173b57] sm:mt-6">
              We couldn’t find that{" "}
              <span className="text-[#d86618]">drawing.</span>
            </h1>

            <p className="mt-5 max-w-[49ch] text-[15px] leading-[1.75] text-[#5c7589] sm:mt-6 sm:text-[17px]">
              The page may have moved, or the link may be outdated. Head back to
              the homepage or explore our completed estimating work.
            </p>

            <nav
              aria-label="Find another page"
              className="mt-7 flex min-w-0 flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-8"
            >
              <Link
                href="/"
                data-ui-press="button"
                className="group inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#143c5a] px-6 py-3 text-sm font-bold text-white shadow-[0_12px_25px_-18px_rgba(20,60,90,0.8)] transition-[background-color,transform,scale] duration-200 hover:bg-[#245c7c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245c7c] min-[420px]:w-auto"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="h-[17px] w-[17px] transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none"
                />
                Return home
              </Link>

              <Link
                href="/work-samples"
                data-ui-press="button"
                className="group inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-[#b7cbd7] bg-white/80 px-6 py-3 text-sm font-bold text-[#173b57] transition-[border-color,background-color,scale] duration-200 hover:border-[#739db4] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#245c7c] min-[420px]:w-auto"
              >
                View work samples
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-[17px] w-[17px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                />
              </Link>
            </nav>
          </section>

          <figure className="relative m-0 min-w-0 lg:-mr-3 xl:-mr-6">
            {/* One cohesive estimating desk scene, rather than several floating UI items. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 -top-3 bottom-5 left-6 rounded-[25px] border-2 border-dashed border-[#a8c4d3]/65 sm:-right-5 sm:-top-5"
            />
            <div className="relative overflow-hidden rounded-[20px] border border-[#dbe6ec] bg-white/90 p-2 shadow-[0_28px_60px_-38px_rgba(15,53,78,0.4)] sm:rounded-[26px] sm:p-3">
              <ImageLoadingPlaceholder />
              <Image
                src="/images/404-construction-illustration.webp"
                width={925}
                height={675}
                sizes="(max-width: 1023px) 100vw, 52vw"
                priority
                alt="Architectural plans and estimating tools, with a missing drawing area highlighted and the number 404 under a magnifier"
                className="block h-auto w-full rounded-[14px] sm:rounded-[18px]"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-2 right-2 h-[5px] w-[34%] rounded-l-sm bg-[#f3aa28] sm:bottom-3 sm:right-3"
              />
            </div>
          </figure>
        </div>
      </div>
    </main>
  );
}
