export const MEDICATION_FREQUENCY_OPTIONS = [
  "Once a day",
  "Twice a day",
  "Thrice a day",
  "Every 6 hours",
  "As needed",
];

export const MEDICATION_FREQUENCY_TRANSLATION_KEYS = {
  "Once a day": "frequency.once",
  "Twice a day": "frequency.twice",
  "Thrice a day": "frequency.thrice",
  "Every 6 hours": "frequency.everySixHours",
  "As needed": "frequency.asNeeded",
};

export const getMedicationFrequencyLabel = (frequency, translate) => {
  const translationKey = MEDICATION_FREQUENCY_TRANSLATION_KEYS[frequency];
  return translationKey ? translate(translationKey) : frequency;
};
