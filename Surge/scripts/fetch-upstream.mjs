import { setTimeout as delay } from 'node:timers/promises';

const TEMPORARY_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [2000, 5000];

export async function fetchUpstream(url, options) {
  let response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
  for (const delayMs of RETRY_DELAYS_MS) {
    if (response.url !== url || !TEMPORARY_STATUSES.has(response.status)) break;
    console.warn(`上游暂时不可用（HTTP ${response.status}），${delayMs / 1000} 秒后重试：${url}`);
    await response.body?.cancel().catch(() => {});
    await delay(delayMs);
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
  }
  return response;
}
