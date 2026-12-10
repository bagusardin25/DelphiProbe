import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Direction } from "../shared/types.js";

export interface DirectionalLockEntry {
  marketAddress: string;
  lockedDirection: Direction;
  submissionIds: string[];
  updatedAtUtc: string;
}

export type DirectionalLockStore = Record<string, DirectionalLockEntry>;

export function getLocksPath(rootDir: string): string {
  return resolve(rootDir, "state", "locks.json");
}

export function loadLocks(rootDir: string): DirectionalLockStore {
  const filePath = getLocksPath(rootDir);
  if (!existsSync(filePath)) return {};
  try {
    const parsed = JSON.parse(readFileSync(filePath, "utf8")) as DirectionalLockStore;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocks(rootDir: string, store: DirectionalLockStore): void {
  const filePath = getLocksPath(rootDir);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(store, null, 2) + "\n", "utf8");
}

export function normalizeAddress(address: string): string {
  return address.trim().toLowerCase();
}

export function checkDirectionalLock(
  store: DirectionalLockStore,
  marketAddress: string,
  requestedDirection: Direction
): { ok: boolean; existing: DirectionalLockEntry | null; reason: string } {
  const key = normalizeAddress(marketAddress);
  const existing = store[key] ?? null;
  if (!existing) {
    return {
      ok: true,
      existing: null,
      reason: `Market ${marketAddress.slice(0, 10)}... is unlocked; will lock to ${requestedDirection} on submit.`,
    };
  }
  if (existing.lockedDirection !== requestedDirection) {
    return {
      ok: false,
      existing,
      reason: `BLOCKED: Market ${marketAddress.slice(0, 10)}... is already locked to ${existing.lockedDirection} (${existing.submissionIds.length} prior submit). Submitting ${requestedDirection} cancels settlement rewards per official rules.`,
    };
  }
  return {
    ok: true,
    existing,
    reason: `Matches locked direction ${existing.lockedDirection} on ${marketAddress.slice(0, 10)}... (0 opposing-side cancellations).`,
  };
}

export function recordDirectionalLock(
  rootDir: string,
  marketAddress: string,
  direction: Direction,
  submissionId: string
): DirectionalLockEntry {
  const store = loadLocks(rootDir);
  const key = normalizeAddress(marketAddress);
  const check = checkDirectionalLock(store, marketAddress, direction);
  if (!check.ok) {
    throw new Error(check.reason);
  }
  const existing = store[key];
  const updated: DirectionalLockEntry = {
    marketAddress: key,
    lockedDirection: direction,
    submissionIds: existing
      ? Array.from(new Set([...existing.submissionIds, submissionId]))
      : [submissionId],
    updatedAtUtc: new Date().toISOString(),
  };
  store[key] = updated;
  saveLocks(rootDir, store);
  return updated;
}

export function resetLocks(rootDir: string): void {
  saveLocks(rootDir, {});
}
