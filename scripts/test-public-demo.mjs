import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const source = read("app/demo/demo-data.ts");
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const demo = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));

test("public URL accepts only known views and templates", () => {
  assert.equal(demo.resolveView("vault"), "vault");
  for (const invalid of [undefined, ["vault"], "/dashboard", "other"]) {
    assert.equal(demo.resolveView(invalid), "overview");
  }
  assert.equal(demo.resolveTemplate("family-care-binder").id, "family-care-binder");
  assert.equal(demo.resolveTemplate("/dashboard").id, "school-enrollment-packet");
});

test("household selection returns only its own fictional members", () => {
  assert.equal(demo.getProfiles("sample").length, 2);
  assert.equal(demo.getProfiles("example").length, 1);
  assert.equal(demo.getProfiles("missing").length, 0);
  assert.equal(demo.getProfile("sample", "riley"), undefined);
});

test("autofill copies only fields belonging to the selected template", () => {
  const values = demo.autofill("school-enrollment-packet", "sample", "avery");
  assert.equal(values.fullName, "Avery Sample");
  assert.equal(values.school, "Demo Academy");
  assert.equal(Object.hasOwn(values, "email"), false);
  assert.deepEqual(Object.keys(values), demo.templates[0].fields);
});

test("autofill cannot mix household data or accept unknown templates", () => {
  assert.deepEqual(demo.autofill("school-enrollment-packet", "sample", "riley"), {});
  assert.deepEqual(demo.autofill("unknown", "sample", "avery"), {});
  assert.deepEqual(demo.autofill("school-enrollment-packet", "unknown", "avery"), {});
  assert.equal(demo.autofill("school-enrollment-packet", "example", "riley").school, "Example Learning Center");
});

test("missing sample fields are left blank instead of inventing values", () => {
  const values = demo.autofill("school-enrollment-packet", "sample", "morgan");
  assert.equal(values.fullName, "Morgan Sample");
  assert.equal(Object.hasOwn(values, "school"), false);
});

test("import mapping yields the same defined fields in the preview", () => {
  assert.deepEqual(demo.importedTemplate.fields, demo.sampleImport.map(({ key }) => key));
  const values = demo.autofill(demo.importedTemplate.id, "sample", "avery");
  assert.equal(values.emergencyName, "Morgan Sample");
  assert.equal(Object.hasOwn(values, "notes"), false);
});

test("saved demo draft takes a snapshot rather than mutating input", () => {
  const values = demo.autofill("school-enrollment-packet", "sample", "avery");
  const draft = demo.makeDraft(1, "school-enrollment-packet", "sample", "avery", values);
  values.fullName = "changed";
  assert.equal(draft.values.fullName, "Avery Sample");
  assert.equal(draft.profileId, "avery");
});

test("fixtures use reserved fictional email domains and telephone ranges", () => {
  for (const profile of demo.profiles) {
    assert.match(profile.values.email, /@example\.invalid$/);
    assert.match(profile.values.phone, /^202-555-01\d\d$/);
    assert.match(profile.values.emergencyPhone, /^202-555-01\d\d$/);
  }
});

test("demo code has no database, server actions, API calls or browser storage", () => {
  const files = ["app/demo/demo-data.ts", "app/demo/demo-workspace.tsx", "app/demo/page.tsx"];
  const allowedImports = new Set(["next", "next/link", "react", "./demo-data", "./demo-workspace", "./demo.module.css"]);
  for (const file of files) {
    const code = read(file);
    const ast = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
    for (const statement of ast.statements) {
      if (ts.isImportDeclaration(statement)) {
        assert.ok(allowedImports.has(statement.moduleSpecifier.text), `Unexpected import in ${file}: ${statement.moduleSpecifier.text}`);
      }
    }
    assert.doesNotMatch(code, /["']use server["']|\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|navigator\.sendBeacon|action\s*=/);
  }
});

test("private dashboard route still uses existing session handling and cannot be bypassed by a demo prefix", () => {
  const proxy = read("proxy.ts");
  assert.match(proxy, /pathname === "\/demo" \|\| request\.nextUrl\.pathname === "\/demo\/"\)/);
  assert.match(proxy, /return updateSession\(request\)/);
  const session = read("utils/supabase/proxy.ts");
  assert.match(session, /pathname\.startsWith\("\/dashboard"\)/);
  assert.match(session, /pathname\.startsWith\("\/developers"\)/);
  assert.match(session, /if \(!user && isProtected\)/);
});

test("marketing and login offer guest exploration and an explicit private sign-in path", () => {
  const home = read("app/home-marketing.tsx");
  const login = read("app/auth/login/page.tsx");
  assert.match(home, /Try the demo — no login required/);
  assert.match(home, /href="\/dashboard" prefetch=\{false\}/);
  assert.doesNotMatch(home, /href[:=]\s*"\/dashboard\//);
  assert.match(login, /href="\/demo"/);
});

test("missing private configuration fails closed but does not interrupt the exact demo route", () => {
  const proxy = read("proxy.ts");
  assert.ok(proxy.indexOf('pathname === "/demo"') < proxy.indexOf("!isWorkspaceConfigured()"));
  assert.match(proxy, /if \(isProtected && !isWorkspaceConfigured\(\)\)/);
  assert.match(proxy, /status: 503/);
  assert.match(proxy, /login\.pathname = "\/auth\/login"/);
  const login = read("app/auth/login/page.tsx");
  assert.match(login, /workspaceAvailable \? \(/);
  assert.match(login, /private workspace is not configured/);
});

test("database module imports without a connection string but rejects actual data access", async () => {
  // Exercise the real module's no-credential behavior with inert dependencies:
  // no pool or client constructor is allowed to run.
  const moduleSource = read("lib/prisma.ts")
    .replace(/import \{ PrismaPg \}[^;]+;/, "class PrismaPg { constructor(_pool: unknown) { throw Error('unexpected adapter'); } }")
    .replace(/import \{ Pool \}[^;]+;/, "class Pool { constructor(_options: unknown) { throw Error('unexpected pool'); } }")
    .replace(/import \{ PrismaClient \}[^;]+;/, "class PrismaClient { constructor(_options: unknown) { throw Error('unexpected client'); } }")
    .replace("process.env.DATABASE_URL", "undefined");
  const js = ts.transpileModule(moduleSource, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  const imported = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  assert.throws(() => imported.prisma.familyMember, /Missing DATABASE_URL/);
  assert.throws(() => imported.prisma.$queryRaw, /Missing DATABASE_URL/);
});
