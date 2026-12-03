import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';

export interface SkyraFirebaseConfig {
  apiKey: string;
  authDomain?: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIREBASE_REQUIRED_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_PROJECT_ID',
] as const;

export const FIREBASE_OPTIONAL_ENV_KEYS = [
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_CRM_WORKSPACE_ID',
] as const;

function readEnvRecord(): Record<string, string | undefined> {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string | undefined> }).env) {
      return (import.meta as unknown as { env: Record<string, string | undefined> }).env;
    }
  } catch {
    // Ignore environments where import.meta.env is unavailable (e.g. Node unit runners)
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env;
  }
  return {};
}

export function resolveFirebaseConfig(
  envOverride?: Record<string, string | undefined>
): SkyraFirebaseConfig | null {
  const env = envOverride ?? readEnvRecord();
  const apiKey = String(env.VITE_FIREBASE_API_KEY || '').trim();
  const projectId = String(env.VITE_FIREBASE_PROJECT_ID || '').trim();
  if (!apiKey || !projectId) {
    return null;
  }

  return {
    apiKey,
    projectId,
    authDomain: String(env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`).trim(),
    storageBucket: String(env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`).trim(),
    messagingSenderId: String(env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim() || undefined,
    appId: String(env.VITE_FIREBASE_APP_ID || '').trim() || undefined,
  };
}

export function isFirebaseConfigured(
  envOverride?: Record<string, string | undefined>
): boolean {
  return resolveFirebaseConfig(envOverride) !== null;
}

export function getCrmWorkspaceId(
  envOverride?: Record<string, string | undefined>
): string {
  const env = envOverride ?? readEnvRecord();
  const raw = String(env.VITE_CRM_WORKSPACE_ID || 'skyra_holidays_prod').trim();
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_') || 'skyra_holidays_prod';
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  const config = resolveFirebaseConfig();
  if (!config) return null;
  if (cachedApp) return cachedApp;

  cachedApp = getApps().length > 0 ? getApp() : initializeApp(config);
  return cachedApp;
}

export function getFirestoreDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getFirebaseApp();
  if (!app) return null;
  cachedDb = getFirestore(app);
  return cachedDb;
}
