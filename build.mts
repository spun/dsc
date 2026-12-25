import * as esbuild from "esbuild";
import { watch } from "node:fs";
import { cp, mkdir, rm } from "node:fs/promises";
import config from "./dev.config.json" with { type: "json" };

// Copies everything inside src-web/ into public/
const copyWeb = () => cp("src-web", "public", { recursive: true });

// delete any output folder if it already exists
await rm("public", { recursive: true, force: true });
// copy the static site
await copyWeb();
// create the folder for the bookmarklet
await mkdir("public/dist", { recursive: true });

// Plugin that turns `import './<file>.css'` into JS that adds the <style> tag
const inlineCss: esbuild.Plugin = {
  name: "inline-css",
  setup(build) {
    build.onLoad({ filter: /\.css$/ }, async (args) => {
      // Read and minify the CSS
      const css = await esbuild.build({
        entryPoints: [args.path],
        bundle: true,
        minify: true,
        write: false,
      });
      const text = JSON.stringify(css.outputFiles[0]?.text);
      return {
        contents: `const s = document.createElement('style'); s.textContent = ${text}; document.head.append(s);`,
        loader: "js", // treat content as JavaScript, not CSS
        watchFiles: [args.path],
      };
    });
  },
};

// Settings used by both builds
const shared: esbuild.BuildOptions = {
  outdir: "public/dist",
  bundle: true,
  minify: true, // make it as small as possible
  target: "es2020", // JavaScript version to produce
  plugins: [inlineCss],
  logLevel: "info", // print build results and errors in the terminal
};

// Configure esbuild. This doesn't build anything yet.
// A "context" holds the settings so we can build repeatedly
const bundled = await esbuild.context({
  ...shared,
  entryPoints: ["src-bookmarklet/main-bundle.ts"],
  format: "iife", // wrap in a function to avoid leaking globals (Immediately Invoked Function Expression)
});

const split = await esbuild.context({
  ...shared,
  entryPoints: ["src-bookmarklet/main.ts"],
  splitting: true, // merge all imports into one file
  format: "esm", // splitting needs ES modules
  entryNames: "[name]", // main.js keeps its name
  chunkNames: "[name]-[hash]", // other files get a hash
});

// check if we ran "node build.mjs --watch"
const dev = process.argv.includes("--watch");
if (dev) {
  // Rebuild when the bookmarklet code changes
  await bundled.watch();
  await split.watch();
  // Copy the site again when anything in src-web/ changes
  watch("src-web", { recursive: true }, () => {
    copyWeb().catch(console.error);
  });
  // Serve public/ at http://localhost:<port>
  const { port } = await bundled.serve({
    servedir: "public",
    port: config.port,
    cors: { origin: "*" },
  });
  console.log(`http://localhost:${port}`);
} else {
  try {
    // Build once
    await Promise.all([bundled.rebuild(), split.rebuild()]);
  } finally {
    // Shut esbuild down so the script can exit
    await Promise.all([bundled.dispose(), split.dispose()]);
  }
}
