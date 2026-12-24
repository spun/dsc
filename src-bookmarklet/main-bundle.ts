// src/main-bundle.ts
// This file contains the same logic of "main.js" but without using
// the dynamic import feature that can cause CORS problems.
import youtube from "./youtube/youtube";
import twitch from "./twitch/twitch";
import mixer from "./mixer/mixer";

(() => {
  // Check current domain
  switch (location.hostname) {
    case "www.youtube.com":
      void youtube();
      break;
    case "www.twitch.tv":
    case "twitch.tv":
      void twitch();
      break;
    case "mixer.com":
      mixer();
      break;
    default:
      console.log(`Unknown domain: ${location.hostname}`);
      break;
  }
})();
