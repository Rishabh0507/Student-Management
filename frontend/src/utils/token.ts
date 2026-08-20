export function isTokenExpired(token: string): boolean {
  const [, payload] = token.split('.');

  if (!payload) return true;

  try {
    const decoded = JSON.parse(window.atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
      exp?: number;
    };
    return decoded.exp ? decoded.exp * 1000 <= Date.now() : false;
  } catch {
    return true;
  }
}
