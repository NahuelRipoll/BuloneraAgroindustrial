export function orderContact(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const { name, phone, mode } = value as Record<string, unknown>;
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 90 ||
      typeof phone !== "string" || !/^\d{10,15}$/.test(phone) ||
      (mode !== "pickup" && mode !== "shipping")) return null;
  return { name: name.trim(), phone, mode };
}
