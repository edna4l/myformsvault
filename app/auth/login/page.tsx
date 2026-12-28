import Link from "next/link";
import { Suspense } from "react";

import { isWorkspaceConfigured } from "@/lib/workspace-availability";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const workspaceAvailable = isWorkspaceConfigured();
  return (
    <main className="app-shell">
      <div style={{ maxWidth: 440, margin: "4rem auto" }}>
        <div className="form-surface">
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", marginBottom: "1.5rem" }}>
            <div className="brand-mark" style={{ width: "2.6rem", height: "2.6rem", borderRadius: "999px", display: "grid", placeItems: "center", background: "linear-gradient(135deg, #4330a8, #5b6ee1)", color: "white", fontSize: "0.82rem", fontWeight: 800 }}>
              MFV
            </div>
            <span style={{ fontWeight: 700, letterSpacing: "-0.04em", fontSize: "1rem" }}>
              MyFormsVault
            </span>
          </div>

          <span className="eyebrow">Private workspace</span>
          <h1
            style={{
              fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
              letterSpacing: "-0.05em",
              lineHeight: 0.95,
              margin: "0.6rem 0 1.5rem",
            }}
          >
            Sign in to your account
          </h1>

          {workspaceAvailable ? (
            <Suspense>
              <LoginForm />
            </Suspense>
          ) : (
            <div className="notice warning">
              The private workspace is not configured in this environment. You can still explore the public demo.
            </div>
          )}
          <p style={{ marginTop: "1.25rem", lineHeight: 1.5, color: "var(--ink-700)" }}>
            Just exploring? No account is needed for the public demo.
          </p>
          <div className="button-row" style={{ marginTop: ".75rem", flexWrap: "wrap" }}>
            <Link href="/demo" className="button button-secondary">Try public demo</Link>
            <Link href="/" className="button button-ghost">Home</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
