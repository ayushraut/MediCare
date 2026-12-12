export const MEDICATION_FREQUENCY_OPTIONS = [
  "Once a day",
  "Twice a day",
  "Thrice a day",
  "Every 6 hours",
  "As needed",
];

export const MEDICATION_FREQUENCY_TRANSLATION_KEYS = {
  "Once a day": "frequencyOnce",
  "Twice a day": "frequencyTwice",
  "Thrice a day": "frequencyThrice",
  "Every 6 hours": "frequencyEverySixHours",
  "As needed": "frequencyAsNeeded",
};

export const getMedicationFrequencyLabel = (frequency, translate) => {
  const translationKey = MEDICATION_FREQUENCY_TRANSLATION_KEYS[frequency];
  return translationKey ? translate(translationKey) : frequency;
};
