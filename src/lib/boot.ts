import { MOTION_KEY, REDUCED_QUERY } from "./motion";

/** Runs before first paint; data-sky="wait" hides the first screen until the stars draw the name. */
export const bootScript = `try{var d=document.documentElement,m=localStorage.getItem("${MOTION_KEY}");d.dataset.motion=m||(matchMedia("${REDUCED_QUERY}").matches?"off":"on");if(window.WebGLRenderingContext)d.dataset.sky="wait"}catch(e){}`;
