// fakt numbers (0-9)
export const onlyNumbers = (value) => value.replace(/\D/g, "");

// fakt alphabets (A-Z, a-z) ani space (Ayush Kumar sathi)
export const onlyAlphabets = (value) => value.replace(/[^A-Za-z\s]/g, "");