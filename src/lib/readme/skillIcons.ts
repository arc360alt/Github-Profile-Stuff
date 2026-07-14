// This list is derived programmatically from the skill-icons repository
// (https://github.com/tandpfun/skill-icons), the source of truth behind the
// https://skillicons.dev API this widget proxies. Do not hand-edit — if the
// upstream icon set changes, regenerate from their `icons/` directory listing.

export const SKILL_ICON_NAMES: string[] = [
  "ableton", "activitypub", "actix", "adonis", "aftereffects", "aiscript", "alpinejs", "anaconda",
  "androidstudio", "angular", "ansible", "apollo", "apple", "appwrite", "arch", "arduino",
  "astro", "atom", "audition", "autocad", "aws", "azul", "azure", "babel",
  "bash", "bevy", "bitbucket", "blender", "bootstrap", "bsd", "bun", "c",
  "cassandra", "clion", "clojure", "cloudflare", "cmake", "codepen", "coffeescript", "cpp",
  "crystal", "cs", "css", "cypress", "d3", "dart", "debian", "deno",
  "devto", "discord", "discordbots", "discordjs", "django", "docker", "dotnet", "dynamodb",
  "eclipse", "elasticsearch", "electron", "elixir", "elysia", "emacs", "ember", "emotion",
  "expressjs", "fastapi", "fediverse", "figma", "firebase", "flask", "flutter", "forth",
  "fortran", "gamemakerstudio", "gatsby", "gcp", "gherkin", "git", "github", "githubactions",
  "gitlab", "gmail", "godot", "golang", "gradle", "grafana", "graphql", "gtk",
  "gulp", "haskell", "haxe", "haxeflixel", "heroku", "hibernate", "html", "htmx",
  "idea", "illustrator", "instagram", "ipfs", "java", "javascript", "jenkins", "jest",
  "jquery", "julia", "kafka", "kali", "kotlin", "ktor", "kubernetes", "laravel",
  "latex", "less", "linkedin", "linux", "lit", "lua", "markdown", "mastodon",
  "materialui", "matlab", "maven", "mint", "misskey", "mongodb", "mysql", "neovim",
  "nestjs", "netlify", "nextjs", "nginx", "nim", "nix", "nodejs", "notion",
  "npm", "nuxtjs", "obsidian", "ocaml", "octave", "opencv", "openshift", "openstack",
  "p5js", "perl", "photoshop", "php", "phpstorm", "pinia", "pkl", "plan9",
  "planetscale", "pnpm", "postgresql", "postman", "powershell", "premiere", "prisma", "processing",
  "prometheus", "pug", "pycharm", "python", "pytorch", "qt", "r", "rabbitmq",
  "rails", "raspberrypi", "react", "reactivex", "redhat", "redis", "redux", "regex",
  "remix", "replit", "rider", "robloxstudio", "rocket", "rollupjs", "ros", "ruby",
  "rust", "sass", "scala", "scikitlearn", "selenium", "sentry", "sequelize", "sketchup",
  "solidity", "solidjs", "spotify", "spring", "sqlite", "stackoverflow", "styledcomponents", "sublime",
  "supabase", "svelte", "svg", "swift", "symfony", "tailwindcss", "tauri", "tensorflow",
  "terraform", "threejs", "twitter", "typescript", "ubuntu", "unity", "unrealengine", "v",
  "vala", "vercel", "verilog", "vim", "visualstudio", "vite", "vitest", "vscode",
  "vscodium", "vuejs", "vuetify", "webassembly", "webflow", "webpack", "webstorm", "windicss",
  "windows", "wordpress", "workers", "xd", "yarn", "yew", "zig",
];

/** Short, memorable aliases accepted by skillicons.dev in addition to the canonical names above. */
export const SKILL_ICON_ALIASES: Record<string, string> = {
  "js": "javascript",
  "ts": "typescript",
  "py": "python",
  "tailwind": "tailwindcss",
  "vue": "vuejs",
  "nuxt": "nuxtjs",
  "go": "golang",
  "cf": "cloudflare",
  "wasm": "webassembly",
  "postgres": "postgresql",
  "k8s": "kubernetes",
  "next": "nextjs",
  "mongo": "mongodb",
  "md": "markdown",
  "ps": "photoshop",
  "ai": "illustrator",
  "pr": "premiere",
  "ae": "aftereffects",
  "scss": "sass",
  "sc": "scala",
  "net": "dotnet",
  "gatsbyjs": "gatsby",
  "gql": "graphql",
  "vlang": "v",
  "amazonwebservices": "aws",
  "bots": "discordbots",
  "express": "expressjs",
  "googlecloud": "gcp",
  "mui": "materialui",
  "windi": "windicss",
  "unreal": "unrealengine",
  "nest": "nestjs",
  "ktorio": "ktor",
  "pwsh": "powershell",
  "au": "audition",
  "rollup": "rollupjs",
  "rxjs": "reactivex",
  "rxjava": "reactivex",
  "ghactions": "githubactions",
  "sklearn": "scikitlearn",
};

const NAME_SET = new Set(SKILL_ICON_NAMES);

export function isValidSkillIcon(name: string): boolean {
  return NAME_SET.has(name) || name in SKILL_ICON_ALIASES;
}

export function skillIconImageUrl(names: string[], theme: string, perLine: number): string {
  const params = new URLSearchParams({
    i: names.join(','),
    theme,
    perline: String(perLine),
  });
  return `https://skillicons.dev/icons?${params.toString()}`;
}

// Matches skillicons.dev's own layout math (each icon is a 300-unit tile with
// a 44-unit gutter, scaled down to a 48px icon) so we can size the <img> width
// attribute correctly instead of guessing.
const ICON_TILE = 300;
const ICON_GUTTER = 44;
const ICON_SCALE = 48 / (ICON_TILE - ICON_GUTTER);

export function skillIconGridWidth(iconCount: number, perLine: number): number {
  const columns = Math.max(1, Math.min(perLine, iconCount));
  return Math.round((columns * ICON_TILE - ICON_GUTTER) * ICON_SCALE);
}

