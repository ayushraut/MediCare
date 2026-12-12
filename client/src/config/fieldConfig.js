export const FORM_FIELDS = {
    search: {
        titleKey: "form.search.title",
        icon: "bi-search",
        descriptionKey: "form.search.description",
        fields: [
            { name: "barcode", labelKey: "field.barcode", locked: false },
            { name: "givenName", labelKey: "field.givenName", locked: false },
            { name: "familyName", labelKey: "field.familyName", locked: false },
            { name: "sex", labelKey: "field.sex", locked: false },
            { name: "birthDate", labelKey: "field.birthDate", locked: false },
            { name: "mobile", labelKey: "field.mobile", locked: false },
        ],
    },
    medication: {
        titleKey: "form.medication.title",
        icon: "bi-capsule",
        descriptionKey: "form.medication.description",
        fields: [
            { name: "medicineName", labelKey: "field.medicineName", locked: true },
            { name: "dosage", labelKey: "field.dosage", locked: true },
            { name: "frequency", labelKey: "field.frequency", locked: true },
            { name: "startDate", labelKey: "field.startDate", locked: true },
            { name: "endDate", labelKey: "field.endDate", locked: false },
            { name: "notes", labelKey: "field.notes", locked: false },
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