/** Joins the non-empty parts with single spaces. */
export const words = (...parts: (string | false | undefined)[]): string => parts.filter(Boolean).join(' ');

export const capitalize = (text: string): string => text.charAt(0).toLocaleUpperCase() + text.slice(1);
export const lowerFirst = (text: string): string => text.charAt(0).toLocaleLowerCase() + text.slice(1);
