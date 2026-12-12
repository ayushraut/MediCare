import { renderHook } from "@testing-library/react";
import useTranslation from "./useTranslation";

test("translates module keys and interpolates values", () => {
  const { result } = renderHook(() => useTranslation("home"));

  expect(result.current.t("welcome", { name: "Ayush" })).toBe("Welcome, Ayush 👋");
});

test("throws when a translation key is missing", () => {
  const { result } = renderHook(() => useTranslation("home"));

  expect(() => result.current.t("missing.key")).toThrow("Missing translation: home.missing.key");
});
