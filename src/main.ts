/* ================================================================
   MAIN.TS — Application entry point
================================================================ */

import { initOverworldCallbacks, setupStartButton } from './story';

/* Wire overworld ↔ story callbacks before anything renders */
initOverworldCallbacks();

/* Hook up the loading screen start button */
setupStartButton();
