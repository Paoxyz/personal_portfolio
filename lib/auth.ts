"use client";

const AUTH_STORAGE_KEY = "portfolio_crud_auth_v1";
export const AUTH_CHANGE_EVENT = "portfolio-auth-change";

// Default owner credentials (override via NEXT_PUBLIC_ADMIN_USER / NEXT_PUBLIC_ADMIN_PASS_HASH)
const DEFAULT_ADMIN_USER = process.env.NEXT_PUBLIC_ADMIN_USER || "paolo";
// SHA-256 hex digest of "paolo2026"
const DEFAULT_ADMIN_PASS_HASH =
  process.env.NEXT_PUBLIC_ADMIN_PASS_HASH ||
  "e41108e3342dd24d848fe1f609952345d5fb270bd612349106c52836ba032a2d";

// Compact pure-JS SHA-256 fallback for non-HTTPS contexts where crypto.subtle is unavailable
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  const maxWord = Math.pow(2, 32);
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += "\x80";
  while ((ascii.length % 64) - 56) ascii += "\x00";
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  let result = "";
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function sha256Hex(value: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(value);
    const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return sha256Fallback(binary);
}

export async function verifyCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const normalizedUser = username.trim().toLowerCase();
  if (normalizedUser !== DEFAULT_ADMIN_USER.toLowerCase()) {
    return false;
  }

  const plainOverride = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
  if (plainOverride) {
    return password === plainOverride;
  }

  const hash = await sha256Hex(password);
  return hash === DEFAULT_ADMIN_PASS_HASH;
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    // Clean up legacy localStorage key if present from older builds
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "authenticated";
  } catch {
    return false;
  }
}

export function setAuthenticated(value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    if (value) {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, "authenticated");
    } else {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}
