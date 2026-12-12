export const FORM_FIELDS = {
    search: {
        titleKey: "formSearchTitle",
        icon: "bi-search",
        descriptionKey: "formSearchDescription",
        fields: [
            { name: "barcode", labelKey: "barcode", locked: false },
            { name: "givenName", labelKey: "givenName", locked: false },
            { name: "familyName", labelKey: "familyName", locked: false },
            { name: "sex", labelKey: "sex", locked: false },
            { name: "birthDate", labelKey: "birthDate", locked: false },
            { name: "mobile", labelKey: "mobile", locked: false },
        ],
    },
    medication: {
        titleKey: "formMedicationTitle",
        icon: "bi-capsule",
        descriptionKey: "formMedicationDescription",
        fields: [
            { name: "medicineName", labelKey: "medicineName", locked: true },
            { name: "dosage", labelKey: "dosage", locked: true },
            { name: "frequency", labelKey: "frequency", locked: true },
            { name: "startDate", labelKey: "startDate", locked: true },
            { name: "endDate", labelKey: "endDate", locked: false },
            { name: "notes", labelKey: "notes", locked: false },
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