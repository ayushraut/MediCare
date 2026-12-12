import { createContext, useContext, useState } from "react";
import { FORM_FIELDS, getDefaultConfig } from "../config/fieldConfig";

const FieldConfigContext = createContext(null);
export const useFieldConfig = () => useContext(FieldConfigContext);

const KEY = "fieldConfig";

const loadConfig = () => {
  const defaults = getDefaultConfig();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!saved) return defaults;

    // navin field add zala tar default value ghe
    for (const form of Object.keys(defaults)) {
      defaults[form] = { ...defaults[form], ...(saved[form] || {}) };
    }
    return defaults;
  } catch {
    return defaults;
  }
};

export const FieldConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(loadConfig);

  const save = (next) => {
    setConfig(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  // locked field nehmi visible
  const isVisible = (form, name) => {
    const field = FORM_FIELDS[form]?.fields.find((f) => f.name === name);
    if (field?.locked) return true;
    return config[form]?.[name] !== false;
  };

  const toggle = (form, name) => {
    save({ ...config, [form]: { ...config[form], [name]: !config[form][name] } });
  };

  const setAll = (form, value) => {
    const updated = {};
    FORM_FIELDS[form].fields.forEach((f) => {
      updated[f.name] = f.locked ? true : value;
    });
    save({ ...config, [form]: updated });
  };

  const resetAll = () => save(getDefaultConfig());

  return (
    <FieldConfigContext.Provider value={{ config, isVisible, toggle, setAll, resetAll }}>
      {children}
    </FieldConfigContext.Provider>
  );
}