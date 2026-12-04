// Значения формы: строки, как их ввёл пользователь
import { ALL_FIELDS, type FieldKey } from "./finance";

export type FormValues = Record<FieldKey, string>;

export function emptyValues(): FormValues {
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = "";
    return acc;
  }, {} as FormValues);
}

export function fromNumbers(nums: Partial<Record<FieldKey, number | null>>): FormValues {
  const v = emptyValues();
  for (const k of ALL_FIELDS) {
    const n = nums[k];
    if (n !== null && n !== undefined) v[k] = String(n);
  }
  return v;
}
