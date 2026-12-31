export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const violations = data?.violations?.map((v) => `${v.propertyPath} : ${v.title}`).join(', ');
    throw new Error(violations || data?.message || data?.detail || data?.error || `Erreur ${response.status}`);
  }
  return data;
}