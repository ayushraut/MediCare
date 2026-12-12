import { useCallback } from "react";
import englishTranslations from "../translations/en";

const useTranslation = (namespace) => {
  const moduleTranslations = englishTranslations[namespace];

  if (!moduleTranslations) {
    throw new Error(`Unknown translation module: ${namespace}`);
  }

  const t = useCallback((key, values = {}) => {
    const template = moduleTranslations[key];
    if (typeof template !== "string") {
      throw new Error(`Missing translation: ${namespace}.${key}`);
    }

    return template.replace(/\{\{(\w+)\}\}/g, (placeholder, name) => {
      if (!Object.prototype.hasOwnProperty.call(values, name)) {
        throw new Error(`Missing translation value: ${namespace}.${key}.${name}`);
      }
      return String(values[name]);
    });
  }, [moduleTranslations, namespace]);

  return { t };
};

export default useTranslation;
