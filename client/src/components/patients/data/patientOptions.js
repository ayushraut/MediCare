export const PATIENT_SEX_OPTIONS = ["Male", "Female", "Other"];

export const getPatientSexLabel = (sex, translate) => {
  const option = PATIENT_SEX_OPTIONS.find((value) => value.toLowerCase() === sex?.toLowerCase());
  return option ? translate(`field.sex.${option.toLowerCase()}`) : sex;
};
