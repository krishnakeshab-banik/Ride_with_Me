type ClassValue = string | false | null | undefined;

/** Joins conditional class names, ignoring falsy values. */
export const cn = (...classes: ClassValue[]): string => classes.filter(Boolean).join(' ');
