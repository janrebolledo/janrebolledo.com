import { Sheet } from "@silk-hq/components";
import { useCallback, useEffect, useRef, useState } from "react";
import "@silk-hq/components/unlayered-styles.css";
import "./ProjectSheet.css";

type ActiveProject = {
  href: string;
  title: string;
};

type TravelEvent = {
  progress: number;
};

export default function ProjectSheet() {
  const [presented, setPresented] = useState(false);
  const [project, setProject] = useState<ActiveProject | null>(null);
  const isProjectRoute = useRef(false);

  const handleTravel = useCallback(({ progress }: TravelEvent) => {
    const shell = document.getElementById("site-shell");
    if (!shell) return;

    if (progress <= 0.001) {
      shell.removeAttribute("data-project-sheet-depth");
      shell.style.removeProperty("transform");
      shell.style.removeProperty("border-radius");
      shell.style.removeProperty("filter");
      shell.style.removeProperty("overflow");
      shell.style.removeProperty("will-change");
      return;
    }

    shell.dataset.projectSheetDepth = "true";
    shell.style.transform = `translate3d(0, ${progress * 16}px, 0) scale(${1 - progress * 0.04})`;
    shell.style.borderRadius = `${progress * 28}px`;
    shell.style.filter = `brightness(${1 - progress * 0.08})`;
    shell.style.overflow = "hidden";
    shell.style.willChange = "transform, border-radius, filter";
  }, []);

  const handleTravelStatusChange = useCallback(
    (travelStatus: "entering" | "idleInside" | "stepping" | "exiting" | "idleOutside") => {
      if (travelStatus === "idleOutside" && !isProjectRoute.current) {
        setProject(null);
      }
    },
    [],
  );

  const handlePresentedChange = useCallback((nextPresented: boolean) => {
    setPresented(nextPresented);

    if (!nextPresented && isProjectRoute.current) {
      isProjectRoute.current = false;
      window.history.back();
    }
  }, []);

  const closeProject = useCallback(() => {
    if (isProjectRoute.current) {
      window.history.back();
      return;
    }

    setPresented(false);
    setProject(null);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest<HTMLAnchorElement>("a[data-project-sheet]");
      if (!link || link.target || link.hasAttribute("download")) return;

      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;

      event.preventDefault();
      setProject({
        href: `${destination.pathname}${destination.search}${destination.hash}`,
        title:
          link.dataset.projectTitle ??
          link.closest("article")?.querySelector("h2")?.textContent?.trim() ??
          "Project",
      });
      isProjectRoute.current = true;
      window.history.pushState(
        {
          ...(window.history.state ?? {}),
          __projectSheet: true,
          __projectTitle:
            link.dataset.projectTitle ??
            link.closest("article")?.querySelector("h2")?.textContent?.trim() ??
            "Project",
        },
        "",
        destination.href,
      );
      setPresented(true);
    };

    const handlePopState = (event: PopStateEvent) => {
      if (event.state?.__projectSheet) {
        setProject({
          href: `${window.location.pathname}${window.location.search}${window.location.hash}`,
          title: event.state.__projectTitle ?? "Project",
        });
        isProjectRoute.current = true;
        setPresented(true);
      } else {
        isProjectRoute.current = false;
        setPresented(false);
      }
    };

    document.addEventListener("click", handleClick);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return (
    <Sheet.Root
      className="project-sheet-root"
      license="non-commercial"
      presented={presented}
      onPresentedChange={handlePresentedChange}
      sheetRole="dialog"
    >
      <Sheet.Portal>
        <Sheet.View
          className="project-sheet-view"
          onTravel={handleTravel}
          onTravelStatusChange={handleTravelStatusChange}
          nativeEdgeSwipePrevention
          swipeDismissal
        >
          <Sheet.Backdrop className="project-sheet-backdrop" />
          <Sheet.Content className="project-sheet-content">
            <Sheet.BleedingBackground className="project-sheet-background" />
            <div className="project-sheet-controls">
              <Sheet.Handle
                action="dismiss"
                className="project-sheet-handle"
                aria-label="Close project"
              />
              <Sheet.Title className="sr-only">
                {project?.title ?? "Project"}
              </Sheet.Title>
              <button
                className="project-sheet-close"
                type="button"
                aria-label="Close project"
                onClick={closeProject}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>
            {project && (
              <iframe
                key={project.href}
                src={getProjectFrameUrl(project.href)}
                title={project.title}
                className="project-sheet-frame"
              />
            )}
          </Sheet.Content>
        </Sheet.View>
      </Sheet.Portal>
    </Sheet.Root>
  );
}

function getProjectFrameUrl(href: string) {
  const url = new URL(href, "https://janrebolledo.com");
  url.searchParams.set("__sheet", "1");
  return `${url.pathname}${url.search}${url.hash}`;
}
