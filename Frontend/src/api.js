export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const violations = data?.violations
      ?.map((v) => `${v.propertyPath} : ${v.title}`)
      .join(', ');
    throw new Error(
      violations || data?.message || data?.detail || data?.error || `Erreur ${response.status}`
    );
  }
  return data;
}

export async function logout() {
  await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => null);
}

export function isAdmin(user) {
  return Boolean(user?.roles?.includes('ROLE_ADMIN'));
}
