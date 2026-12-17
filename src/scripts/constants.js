/**
 * Define the package identity, document flags and namespaced localization keys.
 * @module
 */

/** Stable Foundry package identifier. */
export const MODULE_ID = "transfer-stuff";
/** Display name used in application windows. */
export const MODULE_TITLE = "Transfer Stuff";
/** Source version validated against the manifest. */
export const MODULE_VERSION = "14.0.0";
/** Base path for resources served by this module. */
export const MODULE_PATH = `modules/${MODULE_ID}`;

/** Document flags owned by this module. */
export const FLAGS = Object.freeze({
  /** Actor UUID stored on a container item that opens the backpack manager. */
  containerActorUuid: "containerActorUuid",
});

/**
 * Read the installed version, falling back to the authored module version.
 * @returns {string}
 */
export function getModuleVersion() {
  return globalThis.game?.modules?.get(MODULE_ID)?.version ?? MODULE_VERSION;
}

/**
 * Qualify a localization key with the module identifier.
 * @param {string} key
 * @returns {string}
 */
export function translationKey(key) {
  return `${MODULE_ID}.${key}`;
}
