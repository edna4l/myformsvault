// Public demo fixtures only. No production data, database client, auth client or network access.
export const demoViews = ["overview", "templates", "vault", "import", "preview"] as const;
export type DemoView = (typeof demoViews)[number];

export const fieldLabels = {
  fullName: "Full name",
  email: "Email",
  phone: "Phone",
  household: "Household",
  address: "Address",
  school: "School name",
  grade: "Grade level",
  pickup: "Authorized pickup",
  provider: "Insurance provider",
  emergencyName: "Emergency contact",
  emergencyPhone: "Emergency phone",
  organization: "Organization",
  notes: "Additional instructions",
} as const;
export type FieldKey = keyof typeof fieldLabels;
export type DemoValues = Partial<Record<FieldKey, string>>;
export type Profile = {
  id: string;
  householdId: string;
  name: string;
  relationship: string;
  values: DemoValues;
};

export const households = [
  { id: "sample", name: "Sample household" },
  { id: "example", name: "Example household" },
] as const;

export const profiles: readonly Profile[] = [
  {
    id: "avery",
    householdId: "sample",
    name: "Avery Sample",
    relationship: "Student",
    values: {
      fullName: "Avery Sample", email: "avery@example.invalid", phone: "202-555-0101",
      household: "Sample household", address: "100 Demo Lane, Example City",
      school: "Demo Academy", grade: "Grade 6", pickup: "Morgan Sample",
      provider: "Example Demo Plan", emergencyName: "Morgan Sample",
      emergencyPhone: "202-555-0102", organization: "Demo Academy",
    },
  },
  {
    id: "morgan",
    householdId: "sample",
    name: "Morgan Sample",
    relationship: "Parent / guardian",
    values: {
      fullName: "Morgan Sample", email: "morgan@example.invalid", phone: "202-555-0102",
      household: "Sample household", address: "100 Demo Lane, Example City",
      provider: "Example Demo Plan", emergencyName: "Demo contact",
      emergencyPhone: "202-555-0103", organization: "Sample household",
    },
  },
  {
    id: "riley",
    householdId: "example",
    name: "Riley Example",
    relationship: "Family member",
    values: {
      fullName: "Riley Example", email: "riley@example.invalid", phone: "202-555-0104",
      household: "Example household", address: "200 Sample Street, Example City",
      school: "Example Learning Center", grade: "Grade 8", pickup: "Example guardian",
      provider: "Fictional Demo Plan", emergencyName: "Example guardian",
      emergencyPhone: "202-555-0105", organization: "Example Learning Center",
    },
  },
];

export type DemoTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  fields: readonly FieldKey[];
};

export const templates: readonly DemoTemplate[] = [
  {
    id: "school-enrollment-packet", name: "School Enrollment Packet", category: "Education",
    description: "Student details, school records and pickup permissions.",
    fields: ["fullName", "address", "school", "grade", "pickup", "emergencyName", "emergencyPhone"],
  },
  {
    id: "pediatric-medical-intake", name: "Pediatric Medical Intake", category: "Medical",
    description: "Contact, insurance and emergency information. No medical records are used in this demo.",
    fields: ["fullName", "email", "phone", "provider", "emergencyName", "emergencyPhone"],
  },
  {
    id: "family-care-binder", name: "Family Care Binder", category: "Household",
    description: "A reusable household snapshot with essential contacts.",
    fields: ["fullName", "household", "address", "phone", "email", "pickup", "emergencyName", "emergencyPhone"],
  },
  {
    id: "partnership-pipeline", name: "Partnership Pipeline", category: "Intake",
    description: "Reusable contact details for a service or onboarding inquiry.",
    fields: ["fullName", "email", "phone", "organization", "notes"],
  },
];

export const sampleImport = [
  { label: "Student name", key: "fullName" },
  { label: "School name", key: "school" },
  { label: "Grade level", key: "grade" },
  { label: "Emergency contact", key: "emergencyName" },
  { label: "Emergency phone", key: "emergencyPhone" },
  { label: "Additional instructions", key: "notes" },
] as const satisfies readonly { label: string; key: FieldKey }[];

export const importedTemplate: DemoTemplate = {
  id: "sample-import",
  name: "Imported sample form",
  category: "Sample import",
  description: "A sample label mapping created inside this demo.",
  fields: sampleImport.map(({ key }) => key),
};

export const allTemplates = [...templates, importedTemplate];

export function resolveView(value: unknown): DemoView {
  return typeof value === "string" && demoViews.includes(value as DemoView)
    ? (value as DemoView) : "overview";
}

export function resolveTemplate(value: unknown): DemoTemplate {
  return allTemplates.find((item) => item.id === value) ?? templates[0];
}

export function getProfiles(householdId: string): readonly Profile[] {
  return profiles.filter((profile) => profile.householdId === householdId);
}

export function getProfile(householdId: string, profileId: string): Profile | undefined {
  return getProfiles(householdId).find((profile) => profile.id === profileId);
}

export function autofill(templateId: string, householdId: string, profileId: string): DemoValues {
  const template = allTemplates.find((item) => item.id === templateId);
  const profile = getProfile(householdId, profileId);
  if (!template || !profile) return {};
  return Object.fromEntries(
    template.fields.flatMap((key) => profile.values[key] ? [[key, profile.values[key]]] : []),
  );
}

export type Draft = {
  id: number;
  templateId: string;
  householdId: string;
  profileId: string;
  values: DemoValues;
};

export function makeDraft(id: number, templateId: string, householdId: string, profileId: string, values: DemoValues): Draft {
  return { id, templateId, householdId, profileId, values: { ...values } };
}
