// Integraciones
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Cloudflare Pages busca 404.html en la raíz; Astro genera /404/index.html
function cloudflare404() {
	return {
		name: "cloudflare-404",
		hooks: {
			"astro:build:done": ({ dir }) => {
				const base = fileURLToPath(dir);
				const source = join(base, "404", "index.html");
				if (existsSync(source)) {
					copyFileSync(source, join(base, "404.html"));
				}
			},
		},
	};
}

// Configuración de Astro
export default defineConfig({
	// Modo estático (sin servidor)
	output: "static",
	site: "https://tempo-legacy.liuma.app",
	trailingSlash: "always",
	// Preserva el whitespace del output de Astro 6 (default de v7 es 'jsx')
	compressHTML: true,
	prefetch: true,
	integrations: [react(), sitemap(), cloudflare404()],

	// Vite + Tailwind CSS
	vite: {
		plugins: [
			tailwindcss(),
			paraglideVitePlugin({
				project: "./project.inlang",
				outdir: "./src/paraglide",
				emitTsDeclarations: true,
				strategy: ["url", "globalVariable", "baseLocale"],
				trailingSlash: "always",
				urlPatterns: [
					{
						pattern: "/:path(.*)?",
						localized: [
							["en", "/en/:path(.*)?"],
							["es", "/:path(.*)?"],
						],
					},
				],
			}),
		],
		ssr: { external: [] },
		server: {
			watch: { ignored: ["**/.wrangler/**"] },
		},
	},

	// i18n: español por defecto, inglés con prefijo /en/
	i18n: {
		defaultLocale: "es",
		locales: ["es", "en"],
		routing: { prefixDefaultLocale: false },
	},
});
