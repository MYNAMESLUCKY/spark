import { ComponentMetadata, GeneratedFile, WebsiteSpec } from "./types";

function asJsonFile(path: string, value: unknown): GeneratedFile {
  return {
    path,
    content: JSON.stringify(value, null, 2)
  };
}

export function buildNextJsProject(input: {
  spec: WebsiteSpec;
}): { files: GeneratedFile[]; componentMetadata: ComponentMetadata } {
  const { spec } = input;

  const componentMetadata: ComponentMetadata = {
    components: spec.sections.map((s) => ({ id: s.id, component: s.component, props: s.props }))
  };

  const sectionsTsx = `import React from "react";

export type Section = { id: string; component: string; props: Record<string, unknown> };

export function Hero(props: { headline?: string; subheadline?: string }) {
  return (
    <section style={{ padding: 48 }}>
      <h1 style={{ fontSize: 48, margin: 0 }}>{props.headline ?? ""}</h1>
      <p style={{ fontSize: 18, opacity: 0.8 }}>{props.subheadline ?? ""}</p>
    </section>
  );
}

export function FeatureGrid(props: { items?: Array<{ title: string; description: string }> }) {
  const items = props.items ?? [];
  return (
    <section style={{ padding: 48 }}>
      <h2>Features</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {items.map((it) => (
          <div key={it.title} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 16 }}>
            <h3 style={{ marginTop: 0 }}>{it.title}</h3>
            <p style={{ marginBottom: 0, opacity: 0.85 }}>{it.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CallToAction(props: { cta?: string }) {
  return (
    <section style={{ padding: 48 }}>
      <a
        href="#"
        style={{
          display: "inline-block",
          padding: "12px 18px",
          borderRadius: 10,
          background: "black",
          color: "white",
          textDecoration: "none"
        }}
      >
        {props.cta ?? "Call to action"}
      </a>
    </section>
  );
}

export function UnknownSection(props: { component: string }) {
  return (
    <section style={{ padding: 48 }}>
      <p>Unknown section: {props.component}</p>
    </section>
  );
}

export function renderSection(section: Section): React.ReactNode {
  switch (section.component) {
    case "Hero":
      return <Hero {...(section.props as any)} />;
    case "FeatureGrid":
      return <FeatureGrid {...(section.props as any)} />;
    case "CallToAction":
      return <CallToAction {...(section.props as any)} />;
    default:
      return <UnknownSection component={section.component} />;
  }
}
`;

  const pageTsx = `import React from "react";
import { renderSection, Section } from "../components/sections";

const sections: Section[] = ${JSON.stringify(spec.sections, null, 2)} as any;

export default function Page() {
  return (
    <main>
      {sections.map((s) => (
        <React.Fragment key={s.id}>{renderSection(s)}</React.Fragment>
      ))}
    </main>
  );
}
`;

  const layoutTsx = `import React from "react";

export const metadata = {
  title: ${JSON.stringify(spec.title)},
  description: ${JSON.stringify(spec.description ?? "")}
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "ui-sans-serif, system-ui, -apple-system" }}>{children}</body>
    </html>
  );
}
`;

  const files: GeneratedFile[] = [
    {
      path: "package.json",
      content: JSON.stringify(
        {
          name: "generated-website",
          private: true,
          scripts: {
            dev: "next dev",
            build: "next build",
            start: "next start",
            lint: "next lint"
          },
          dependencies: {
            next: "14.2.8",
            react: "18.3.1",
            "react-dom": "18.3.1"
          }
        },
        null,
        2
      )
    },
    { path: "app/layout.tsx", content: layoutTsx },
    { path: "app/page.tsx", content: pageTsx },
    { path: "components/sections.tsx", content: sectionsTsx },
    asJsonFile("generated/component-metadata.json", componentMetadata),
    asJsonFile("generated/website-spec.json", spec),
    { path: ".gitignore", content: "node_modules\n.next\nout\n.env\n" }
  ];

  return { files, componentMetadata };
}
