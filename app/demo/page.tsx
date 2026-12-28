import type { Metadata } from "next";
import DemoWorkspace from "./demo-workspace";
import { resolveTemplate, resolveView } from "./demo-data";
import styles from "./demo.module.css";

export const metadata: Metadata = {
  title: "Interactive demo | MyFormsVault",
  description: "Explore sample household profiles, reusable forms, autofill and form import without signing in. No real personal data is used.",
};

type DemoPageProps = {
  searchParams: Promise<{ view?: string | string[]; template?: string | string[] }>;
};

export default async function DemoPage({ searchParams }: DemoPageProps) {
  const params = await searchParams;
  const view = resolveView(params.view);
  const template = resolveTemplate(params.template);
  return (
    <main className={styles.shell}>
      <DemoWorkspace key={view + ":" + template.id} initialView={view} initialTemplateId={template.id} />
    </main>
  );
}
