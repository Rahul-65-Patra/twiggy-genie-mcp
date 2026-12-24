
import {
  createHash,
  randomBytes,
  timingSafeEqual
} from "node:crypto";

export function generateSecureToken(
  bytes = 32
): string {

  return randomBytes(bytes)
    .toString("hex");
}

export function hashToken(
  token: string
): string {

  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export function secureCompare(
  first: string,
  second: string
): boolean {

  const firstHash = createHash("sha256")
    .update(first)
    .digest();

  const secondHash = createHash("sha256")
    .update(second)
    .digest();

  return timingSafeEqual(
    firstHash,
    secondHash
  );
}

export function redactSensitiveData(
  value: unknown
): unknown {

  if (Array.isArray(value)) {

    return value.map(
      redactSensitiveData
    );
  }

  if (
    value !== null &&
    typeof value === "object"
  ) {

    const result: Record<string, unknown> = {};

    for (
      const [key, item] of
      Object.entries(value)
    ) {

      if (
        /password|token|secret|authorization|api.?key|cookie/i
          .test(key)
      ) {

        result[key] = "[REDACTED]";

      } else {

        result[key] =
          redactSensitiveData(item);
      }
    }

    return result;
  }

  return value;
}
