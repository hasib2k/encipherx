import { useMotion } from "@/components/Providers";

/* True when the visitor switched animations off (header toggle). The OS reduced-motion
   hint alone gives "calm", which keeps the animations. Starts false on the server and on
   first paint, so hydration matches. */
export function useReduced() {
  return useMotion().motion === "off";
}
