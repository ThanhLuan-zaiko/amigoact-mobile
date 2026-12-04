// Reading the data of a notification: shared by the bell text of every kind.

export type NotificationView = {
  text: string;
  // The reason someone gave, shown under the text.
  detail: string | null;
  href: string | null;
};

export type Raw = Record<string, unknown>;

export function field(data: Raw, key: string): string {
  const value = data[key];
  return typeof value === "string" && value.trim() ? value : "";
}

export function orgPath(data: Raw, rest = ""): string | null {
  const slug = field(data, "organization_slug");
  return slug ? `/org/${encodeURIComponent(slug)}${rest}` : null;
}
