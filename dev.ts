import index from "./index.html";

// Bun serves the HTML import with bundling + HMR and falls back to index.html
// for unknown paths (needed for the /callback redirect).
const server = Bun.serve({
  port: 5173,
  routes: { "/*": index },
  development: true,
});

console.log(`Admin frontend on ${server.url}`);
