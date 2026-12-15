import { writeFileSync, readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "SITE_");
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const base = new URL(
    env.SITE_URL || (host ? "https://" + host : "http://localhost:4173"),
  ).origin;
  if (process.env.VERCEL && !base.startsWith("https://"))
    throw Error("Set an HTTPS SITE_URL for production.");
  const paths = ["", "privacy", "terms", "account-deletion", "about"];
  return {
    define: {
      "import.meta.env.VERCEL_HOSTED": JSON.stringify(
        process.env.VERCEL === "1",
      ),
    },
    plugins: [
      react(),
      tailwind(),
      {
        name: "voltverse-meta",
        transformIndexHtml(html) {
          return html.replaceAll("__SITE__", base);
        },
        writeBundle({ dir }) {
          const html = readFileSync(dir + "/index.html", "utf8");
          for (const path of paths.slice(1)) {
            const title = path
              .split("-")
              .map((t) => t[0].toUpperCase() + t.slice(1))
              .join(" ");
            writeFileSync(
              dir + "/" + path + ".html",
              html
                .replace("<title>", "<title>" + title + " | ")
                .replaceAll(base + '/"', base + "/" + path + '"'),
            );
          }
        },
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "robots.txt",
            source:
              "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n",
          });
          this.emitFile({
            type: "asset",
            fileName: "sitemap.xml",
            source:
              '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              paths
                .map((p) => "<url><loc>" + base + "/" + p + "</loc></url>")
                .join("") +
              "</urlset>",
          });
        },
      },
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["manifest.webmanifest"],
        manifest: {
          id: "/",
          start_url: "/",
          scope: "/",
          lang: "en",
          dir: "ltr",
          name: "VOLTVERSE — THE VIRTUAL ENGINEERING LAB",
          short_name: "VoltVerse",
          description:
            "Learn circuits through interactive electrical engineering experiments. CREATED BY ANUJ KUMAR SHARMA",
          categories: ["education", "utilities"],
          display: "standalone",
          orientation: "any",
          theme_color: "#090d1b",
          background_color: "#090d1b",
          icons: [192, 512].flatMap((n) =>
            ["any", "maskable"].map((purpose) => ({
              src:
                "/" + (purpose === "maskable" ? "maskable-" : "") + n + ".png",
              sizes: n + "x" + n,
              type: "image/png",
              purpose,
            })),
          ),
        },
        workbox: {
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [/^\/__\//],
          globPatterns: ["**/*.{js,css,html,png,woff2,webmanifest}"],
          globIgnores: ["**/social.png"],
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  };
});
