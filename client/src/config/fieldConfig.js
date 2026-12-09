export const FORM_FIELDS = {
    search: {
        title: "Search Patient",
        icon: "bi-search",
        description: "Select which fields you want to display on the Patient Search page",
        fields: [
            { name: "barcode", label: "Barcode", locked: false },
            { name: "givenName", label: "Given Name", locked: false },
            { name: "familyName", label: "Family Name", locked: false },
            { name: "sex", label: "Sex", locked: false },
            { name: "birthDate", label: "Born Date", locked: false },
            { name: "mobile", label: "Mobile", locked: false },
        ],
    },
    medication: {
        title: "Add Medication",
        icon: "bi-capsule",
        description: "Select which fields you want to display when adding a medication",
        fields: [
            { name: "medicineName", label: "Medicine Name", locked: true },
            { name: "dosage", label: "Dosage", locked: true },
            { name: "frequency", label: "Frequency", locked: true },
            { name: "startDate", label: "Start Date", locked: true },
            { name: "endDate", label: "End Date", locked: false },
            { name: "notes", label: "Notes", locked: false },
        ],
    },
};

// sagle fields default la visible (true)
export const getDefaultConfig = () =>
    Object.fromEntries(
        Object.entries(FORM_FIELDS).map(([form, { fields }]) => [
            form,
            Object.fromEntries(fields.map((f) => [f.name, true])),
        ])
    );