/** F-033-T58: the project an ID starts with, colon included ("NERV:" of "NERV:F-001-T60"); empty with none. */
export const projectPrefix = (id: string): string => /^[^\s:]+:(?=\S)/.exec(id)?.[0] ?? '';
