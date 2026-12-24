import { useSyncExternalStore } from "react";
import { isStill, onMotionChange } from "./motion";

/** The server (and hydration) render as if motion is on. */
export const useStill = () =>
  useSyncExternalStore(onMotionChange, isStill, () => false);
