"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  autofill, fieldLabels, getProfile, getProfiles, households, importedTemplate, makeDraft,
  profiles, resolveTemplate, sampleImport, templates,
  type DemoValues, type DemoView, type Draft,
} from "./demo-data";
import styles from "./demo.module.css";

const nav: { id: DemoView; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "templates", label: "Templates", icon: "▤" },
  { id: "vault", label: "Household vault", icon: "◈" },
  { id: "import", label: "Import studio", icon: "↳" },
  { id: "preview", label: "Form preview", icon: "▧" },
];

const copy: Record<DemoView, { heading: string; description: string }> = {
  overview: { heading: "Your demo workspace", description: "Explore the workflow from a reusable family profile to a filled form." },
  templates: { heading: "Template library", description: "Choose a reusable form and try filling it with a fictional household profile." },
  vault: { heading: "Household vault", description: "Select a sample household and member to see the information available for autofill." },
  import: { heading: "Import studio", description: "See how sample field labels can be mapped into a reusable form." },
  preview: { heading: "Form preview", description: "Select a fictional profile, fill the matching fields, and save a temporary demo draft." },
};

export default function DemoWorkspace({
  initialView,
  initialTemplateId,
}: {
  initialView: DemoView;
  initialTemplateId: string;
}) {
  const [view, setView] = useState<DemoView>(initialView);
  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [householdId, setHouseholdId] = useState<string>(households[0].id);
  const [profileId, setProfileId] = useState(profiles[0].id);
  const [values, setValues] = useState<DemoValues>({});
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [mapped, setMapped] = useState(false);
  const [message, setMessage] = useState("");
  const nextDraftId = useRef(1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const template = resolveTemplate(templateId);
  const memberOptions = getProfiles(householdId);
  const profile = getProfile(householdId, profileId);
  const filledCount = template.fields.filter((key) => Boolean(values[key])).length;

  function navigate(target: DemoView) {
    setView(target);
    setMessage("");
    // The heading remains mounted; put focus there when changing views by button.
    headingRef.current?.focus();
  }

  function beginTemplate(id: string) {
    setTemplateId(id);
    setValues({});
    navigate("preview");
  }

  function selectHousehold(id: string) {
    const options = getProfiles(id);
    if (!options.length) return;
    setHouseholdId(id);
    setProfileId(options[0].id);
    setValues({});
    setMessage("");
  }

  function selectMember(id: string) {
    if (!getProfile(householdId, id)) return;
    setProfileId(id);
    setValues({});
    setMessage("");
  }

  function fillForm() {
    const filled = autofill(templateId, householdId, profileId);
    setValues(filled);
    setMessage(`Filled ${Object.keys(filled).length} of ${template.fields.length} fields from the selected demo profile.`);
  }

  function saveDraft() {
    if (!filledCount) return;
    const draft = makeDraft(nextDraftId.current++, templateId, householdId, profileId, values);
    setDrafts((current) => [draft, ...current]);
    setMessage("Demo draft saved for this visit only. Nothing was published or sent.");
  }

  function openDraft(draft: Draft) {
    setTemplateId(draft.templateId);
    setHouseholdId(draft.householdId);
    setProfileId(draft.profileId);
    setValues({ ...draft.values });
    navigate("preview");
    setMessage("Temporary demo draft opened.");
  }

  function resetDemo() {
    setView("overview");
    setTemplateId(templates[0].id);
    setHouseholdId(households[0].id);
    setProfileId(profiles[0].id);
    setValues({});
    setDrafts([]);
    setMapped(false);
    nextDraftId.current = 1;
    setMessage("Demo reset. All temporary drafts have been cleared.");
    headingRef.current?.focus();
  }

  const profilePicker = (
    <div className={styles.picker}>
      <label>
        Household
        <select value={householdId} onChange={(event) => selectHousehold(event.target.value)}>
          {households.map((household) => <option key={household.id} value={household.id}>{household.name}</option>)}
        </select>
      </label>
      <label>
        Member profile
        <select value={profileId} onChange={(event) => selectMember(event.target.value)}>
          {memberOptions.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.relationship}</option>)}
        </select>
      </label>
    </div>
  );

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="MyFormsVault homepage">
          <span className={styles.brandMark} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="m12 3 7 3v5.6c0 4-2.8 7.1-7 9.4-4.2-2.3-7-5.4-7-9.4V6l7-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg></span>
          <span><strong>MyFormsVault</strong><small>Public demo</small></span>
        </Link>
        <div className={styles.actions}>
          <button className={styles.secondary} type="button" onClick={resetDemo}>Reset demo</button>
          <Link className={styles.primary} href="/dashboard" prefetch={false}>Sign in / private workspace</Link>
        </div>
      </header>

      <div className={styles.notice}>
        <strong>Demo mode — no login required</strong>
        <span>All profiles are fictional. Changes stay in this tab until you refresh or reset. No uploads, real personal information, or live submissions.</span>
      </div>

      <div className={styles.workspace}>
        <nav className={styles.navigation} aria-label="Demo workspace">
          {nav.map((item) => (
            <button type="button" key={item.id} aria-current={view === item.id ? "page" : undefined}
              onClick={() => navigate(item.id)} className={view === item.id ? styles.activeNav : styles.navButton}>
              <span aria-hidden="true" className={styles.navIcon}>{item.icon}</span>{item.label}
            </button>
          ))}
          <div className={styles.sidebarNote}>
            <strong>Explore freely.</strong>
            <span>Sign in to an existing authorized account for real records, OCR uploads, publishing and extensions.</span>
            <Link href="/#launch-request" prefetch={false}>Request access →</Link>
          </div>
        </nav>

        <div className={styles.content}>
          <div className={styles.heading}>
            <h1 ref={headingRef} tabIndex={-1}>{copy[view].heading}</h1>
            <p>{copy[view].description}</p>
          </div>
          <div role="status" className={message ? styles.feedback : styles.statusEmpty}>{message}</div>

          {view === "overview" && (
            <>
              <div className={styles.stats}>
                <article><span>Reusable templates</span><strong>{templates.length}</strong></article>
                <article><span>Sample profiles</span><strong>{profiles.length}</strong></article>
                <article><span>Temporary drafts</span><strong>{drafts.length}</strong></article>
              </div>
              <section className={styles.panel}>
                <h2>Start a workflow</h2>
                <div className={styles.cardGrid}>
                  <button className={styles.actionCard} type="button" onClick={() => navigate("templates")}><strong>Choose a template</strong><span>School, medical, household or intake.</span><span className={styles.cardLink}>Browse templates →</span></button>
                  <button className={styles.actionCard} type="button" onClick={() => navigate("vault")}><strong>Explore the vault</strong><span>See fictional reusable profiles.</span><span className={styles.cardLink}>Open vault →</span></button>
                  <button className={styles.actionCard} type="button" onClick={() => navigate("import")}><strong>Map a sample form</strong><span>Try the form import workflow.</span><span className={styles.cardLink}>Open import studio →</span></button>
                </div>
              </section>
              <section className={styles.panel}>
                <h2>Temporary demo drafts</h2>
                {drafts.length === 0 ? <p>No drafts yet. Fill a sample template and save a demo draft to see it here.</p> : (
                  <ul className={styles.drafts}>
                    {drafts.map((draft) => <li key={draft.id}>
                      <span><strong>{resolveTemplate(draft.templateId).name}</strong><small>{getProfile(draft.householdId, draft.profileId)?.name} · {Object.keys(draft.values).length} filled fields</small></span>
                      <button type="button" className={styles.secondary} onClick={() => openDraft(draft)}>Open draft {draft.id}</button>
                    </li>)}
                  </ul>
                )}
              </section>
            </>
          )}

          {view === "templates" && (
            <section className={styles.cardGrid} aria-label="Demo templates">
              {templates.map((item) => (
                <article className={styles.templateCard} key={item.id}>
                  <span className={styles.category}>{item.category}</span>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <small>{item.fields.length} sample fields</small>
                  <button className={styles.primary} type="button" onClick={() => beginTemplate(item.id)}>Use {item.name}</button>
                </article>
              ))}
            </section>
          )}

          {view === "vault" && (
            <section className={styles.panel}>
              {profilePicker}
              {profile && <div className={styles.profileCard}>
                <div className={styles.avatar} aria-hidden="true">{profile.name.split(" ").map((part) => part[0]).join("")}</div>
                <div><h2>{profile.name}</h2><p>{profile.relationship} · Fictional demo record</p></div>
              </div>}
              <dl className={styles.details}>
                {profile && Object.entries(profile.values).map(([key, value]) => (
                  <div key={key}><dt>{fieldLabels[key as keyof typeof fieldLabels]}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <button className={styles.primary} type="button" onClick={() => beginTemplate(templateId)}>Try autofill with this profile</button>
            </section>
          )}

          {view === "import" && (
            <section className={styles.panel}>
              <div className={styles.importGrid}>
                <div>
                  <h2>Sample source</h2>
                  <p>Fictional school form · extracted label text</p>
                  <pre className={styles.samplePaper}>{sampleImport.map((field) => field.label).join("\n")}</pre>
                  <button className={styles.primary} type="button" onClick={() => { setMapped(true); setMessage("Sample label mapping complete. No file was uploaded."); }}>Map sample fields</button>
                </div>
                <div>
                  <h2>Mapped fields</h2>
                  {!mapped ? <p>Map the built-in sample to see the matching reusable fields.</p> : (
                    <>
                      <ul className={styles.mapping}>
                        {sampleImport.map((field) => <li key={field.key}><span>{field.label}</span><span aria-hidden="true">→</span><strong>{fieldLabels[field.key]}</strong></li>)}
                      </ul>
                      <button className={styles.primary} type="button" onClick={() => beginTemplate(importedTemplate.id)}>Open mapped form</button>
                    </>
                  )}
                </div>
              </div>
              <p className={styles.help}>This demonstrates mapping pre-extracted sample text. Actual PDF or image uploads, OCR and publishing require the private workspace.</p>
            </section>
          )}

          {view === "preview" && (
            <section className={styles.panel}>
              <div className={styles.previewHeading}>
                <div><span className={styles.category}>{template.category}</span><h2>{template.name}</h2></div>
                <button type="button" className={styles.secondary} onClick={() => navigate("templates")}>Change template</button>
              </div>
              {profilePicker}
              <div className={styles.actions}>
                <button className={styles.primary} type="button" onClick={fillForm}>Autofill with sample profile</button>
                <button className={styles.secondary} type="button" onClick={() => { setValues({}); setMessage("Preview fields cleared."); }}>Clear fields</button>
              </div>
              <p className={styles.help}>{filledCount} of {template.fields.length} fields filled · These read-only fields use fictional sample information.</p>
              <div className={styles.formFields}>
                {template.fields.map((key) => <label key={key}>{fieldLabels[key]}<input readOnly value={values[key] ?? ""} placeholder="Not filled" /></label>)}
              </div>
              <div className={styles.actions}>
                <button className={styles.primary} type="button" onClick={saveDraft} disabled={!filledCount}>Save demo draft</button>
                <button className={styles.secondary} type="button" onClick={() => navigate("overview")}>Back to dashboard</button>
              </div>
              <p className={styles.help}>Demo drafts are temporary and cannot be published or submitted.</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
