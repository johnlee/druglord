import { useSyncExternalStore } from "react";

// Size alone would send landscape phones and large tablets to the street.
// Require a desktop input device and enough usable space for the 3D controls.
const desktop = matchMedia(
  "(min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine)",
);
function subscribe(update: () => void) {
  desktop.addEventListener("change", update);
  return () => desktop.removeEventListener("change", update);
}

function isDesktop() {
  const { userAgent, maxTouchPoints, userAgentData } = navigator as Navigator & {
    userAgentData?: { mobile?: boolean };
  };
  // iPadOS can report the desktop Safari user agent with a trackpad connected.
  return (
    desktop.matches &&
    !userAgentData?.mobile &&
    !/Android|Mobile|Tablet|iPhone|iPad|iPod|Silk\//i.test(userAgent) &&
    !(maxTouchPoints > 1 && /Macintosh/i.test(userAgent))
  );
}

let supported: boolean | undefined;
export function hasWebGL() {
  if (supported === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}
export function useDesktopEncounters() {
  return useSyncExternalStore(subscribe, isDesktop);
}
