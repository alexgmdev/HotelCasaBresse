import { CAPABILITY_MAP, CapabilityKey } from '../constants/capability-map';

export function resolvePermissionKeysFromCapabilities(
  capabilityKeys: CapabilityKey[],
  extraPermissionKeys: string[],
): string[] {
  const finalKeys = new Set<string>();

  for (const capabilityKey of capabilityKeys) {
    const capability = CAPABILITY_MAP[capabilityKey];
    if (!capability) continue;

    for (const permissionKey of capability.baselinePermissionKeys) {
      finalKeys.add(permissionKey);
    }
  }

  for (const permissionKey of extraPermissionKeys) {
    finalKeys.add(permissionKey);
  }

  return Array.from(finalKeys);
}