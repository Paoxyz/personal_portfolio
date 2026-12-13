let isAdminPanelVisible = false;
const listeners = new Set<() => void>();

export function getAdminPanelVisibility(): boolean {
  return isAdminPanelVisible;
}

export function subscribeAdminPanel(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function revealAdminPanel(): void {
  if (isAdminPanelVisible) return;
  isAdminPanelVisible = true;
  listeners.forEach((listener) => listener());
}

export function hideAdminPanel(): void {
  if (!isAdminPanelVisible) return;
  isAdminPanelVisible = false;
  listeners.forEach((listener) => listener());
}

export function toggleAdminPanel(): void {
  isAdminPanelVisible = !isAdminPanelVisible;
  listeners.forEach((listener) => listener());
}
