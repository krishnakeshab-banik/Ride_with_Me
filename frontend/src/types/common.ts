/** A selectable value with its display label. */
export interface Option<T extends string = string> {
  value: T;
  label: string;
}
