import { RunnableLambda } from "@langchain/core/runnables";
import { z } from "zod";
import { BuildPlan, GeneratedFile, GeneratedFileSchema, WebsiteSpec, WebsiteSpecSchema } from "../types";

function titleFromPrompt(prompt: string): string {
  const trimmed = prompt.trim();
  if (!trimmed) return "Website";
  return trimmed.length > 60 ? `${trimmed.slice(0, 57)}...` : trimmed;
}

const codeAgent = new RunnableLambda<{ prompt: string; plan: BuildPlan }, GeneratedFile[]>({
  func: async (input) => {
    const { prompt } = input;
    const files: GeneratedFile[] = [
      {
        path: "package.json",
        content: JSON.stringify(
          {
            name: "generated-app",
            private: true,
            type: "commonjs",
            scripts: {
              build: "tsc -p tsconfig.json",
              start: "node dist/index.js",
              test: "vitest run",
              lint: "eslint . --max-warnings=0"
            },
            dependencies: {
              express: "^4.19.2"
            },
            devDependencies: {
              "@eslint/js": "^9.16.0",
              "@types/express": "^4.17.21",
              "@types/node": "^22.10.2",
              eslint: "^9.16.0",
              typescript: "^5.7.2",
              "typescript-eslint": "^8.16.0",
              vitest: "^2.1.8"
            }
          },
          null,
          2
        )
      },
      {
        path: "tsconfig.json",
        content: JSON.stringify(
          {
            compilerOptions: {
              target: "ES2022",
              module: "CommonJS",
              moduleResolution: "Node",
              rootDir: ".",
              outDir: "dist",
              esModuleInterop: true,
              strict: true,
              skipLibCheck: true
            },
            include: ["src/**/*.ts", "tests/**/*.ts"]
          },
          null,
          2
        )
      },
      {
        path: "eslint.config.js",
        content:
          "const js = require(\"@eslint/js\");\nconst tseslint = require(\"typescript-eslint\");\n\nmodule.exports = tseslint.config(\n  js.configs.recommended,\n  ...tseslint.configs.recommended,\n  {\n    files: [\"**/*.ts\"],\n    languageOptions: {\n      parserOptions: { projectService: true, tsconfigRootDir: __dirname }\n    }\n  },\n  { ignores: [\"dist/**\", \"node_modules/**\"] }\n);\n"
      },
      {
        path: "src/index.ts",
        content:
          "import express from \"express\";\n\nconst app = express();\napp.use(express.json());\n\napp.get(\"/\", (_req, res) => {\n  res.json({ ok: true, prompt: " +
          JSON.stringify(prompt) +
          " });\n});\n\nconst port = process.env.PORT ? Number(process.env.PORT) : 3000;\napp.listen(port, () => {\n  // eslint-disable-next-line no-console\n  console.log(`listening on ${port}`);\n});\n"
      },
      {
        path: "tests/basic.test.ts",
        content:
          "import { describe, expect, it } from \"vitest\";\n\ndescribe(\"basic\", () => {\n  it(\"adds\", () => {\n    expect(1 + 1).toBe(2);\n  });\n});\n"
      },
      {
        path: "README.md",
        content: `# Generated App\n\nPrompt:\n\n> ${prompt}\n`
      },
      { path: ".gitignore", content: "node_modules\ndist\n.env\n" }
    ];

    return z.array(GeneratedFileSchema).parse(files);
  }
});

const websiteAgent = new RunnableLambda<{ prompt: string; plan: BuildPlan }, WebsiteSpec>({
  func: async (input) => {
    const spec: WebsiteSpec = {
      title: titleFromPrompt(input.prompt),
      description: "Generated website",
      sections: [
        { id: "hero", component: "Hero", props: { headline: "Welcome", subheadline: input.prompt } },
        {
          id: "features",
          component: "FeatureGrid",
          props: {
            items: [
              { title: "Fast", description: "Generated quickly from a prompt." },
              { title: "Composable", description: "Section-based architecture." },
              { title: "Exportable", description: "Download as a git-compatible bundle." }
            ]
          }
        },
        { id: "cta", component: "CallToAction", props: { cta: "Get Started" } }
      ]
    };

    return WebsiteSpecSchema.parse(spec);
  }
});

export async function runCodeAgent(input: { prompt: string; plan: BuildPlan }): Promise<GeneratedFile[]> {
  return codeAgent.invoke(input);
}

export async function runWebsiteAgent(input: { prompt: string; plan: BuildPlan }): Promise<WebsiteSpec> {
  return websiteAgent.invoke(input);
}
