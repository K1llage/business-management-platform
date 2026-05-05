export const CACHE_KEYS = {
  APPOINTMENTS_ALL: "appointments:all",

  APPOINTMENT_BY_ID: (id: string) => `appointments:id:${id}`,
} as const;