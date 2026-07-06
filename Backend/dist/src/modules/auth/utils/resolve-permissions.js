"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvePermissionKeysFromCapabilities = resolvePermissionKeysFromCapabilities;
const capability_map_1 = require("../constants/capability-map");
function resolvePermissionKeysFromCapabilities(capabilityKeys, extraPermissionKeys) {
    const finalKeys = new Set();
    for (const capabilityKey of capabilityKeys) {
        const capability = capability_map_1.CAPABILITY_MAP[capabilityKey];
        if (!capability)
            continue;
        for (const permissionKey of capability.baselinePermissionKeys) {
            finalKeys.add(permissionKey);
        }
    }
    for (const permissionKey of extraPermissionKeys) {
        finalKeys.add(permissionKey);
    }
    return Array.from(finalKeys);
}
//# sourceMappingURL=resolve-permissions.js.map