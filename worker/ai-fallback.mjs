// 一時的な上流障害時のみ、Anthropic → Google Gemini へ1回切り替える判定
export function transientKind(result) {
  if (!result || result.ok) return null;
  if (result.refused) return null;
  if (result.network) return 'network';
  if (result.authFailed) return 'auth';
  const status = Number(result.status) || 0;
  if (!result.unbilled) return null;
  if (status === 401 || status === 403 || status === 408 || status === 429 || status >= 500) {
    return `status_${status}`;
  }
  return null;
}

export function logFallback(route, from, to, kind) {
  console.log(JSON.stringify({ ai_fallback: { route, from, to, kind: String(kind || '') } }));
}
