// Bilibili UIDs are now 16 digits (e.g. 3691009267469109), which can exceed
// Number.MAX_SAFE_INTEGER. Validate as BigInt and return the UID as a string so
// it survives the JSON IPC hop to the Rust backend (i64) without precision loss.
const MAX_UID = 9223372036854775807n; // i64::MAX
const SPACE_URL_PATTERN =
  /^(?:https?:\/\/)?space\.bilibili\.com\/(\d+)(?:[/?#].*)?$/i;

export function parseDynamicTarget(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(SPACE_URL_PATTERN);
  const rawUid = match?.[1] ?? (/^\d+$/.test(trimmed) ? trimmed : "");

  let uid: bigint | null = null;
  if (rawUid) {
    try {
      uid = BigInt(rawUid);
    } catch {
      uid = null;
    }
  }

  if (uid === null || uid <= 0n || uid > MAX_UID) {
    throw new Error("请输入有效的用户 UID 或 B 站空间主页链接");
  }

  return uid.toString();
}
