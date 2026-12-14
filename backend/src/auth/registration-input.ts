export function normalizeRegistrationEmail(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  const atom = "[a-z0-9!#$%&'*+/=?^_`{|}~-]+";
  const label = "[a-z0-9](?:[a-z0-9-]*[a-z0-9])?";
  const pattern = new RegExp(`^${atom}(?:\\.${atom})*@${label}(?:\\.${label})+$`);
  return email.length <= 254 &&
    pattern.test(email) ? email : null;
}
