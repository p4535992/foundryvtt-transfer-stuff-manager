/**
 * Install the dnd5e sheet, drop and item integrations.
 * @module
 */

import { reportError } from "../logger.js";
import { registerWrapper } from "../wrappers.js";

/**
 * Install the wrappers and hooks that integrate with the dnd5e system.
 * @returns {Promise<void>}
 */
export async function registerDnd5eIntegration() {
  if (game.system?.id !== "dnd5e") return;

  let backpackManager;
  let transferStuff;
  try {
    [backpackManager, transferStuff] = await Promise.all([
      import("./backpack-manager/backpack-manager.js"),
      import("./transfer-stuff/transfer-stuff.js"),
    ]);
  } catch (error) {
    reportError("Loading the dnd5e integrations", error);
    return;
  }

  Hooks.on("renderApplicationV2", (application, element) => {
    backpackManager.renderContainerActorField(application, element);
  });

  for (const [target, wrapper] of [
    ["game.dnd5e.applications.actor.BaseActorSheet.prototype._onDropItem", transferStuff.handleActorItemDrop],
    ["game.dnd5e.documents.Item5e.prototype.use", backpackManager.handleContainerUse],
  ]) {
    try {
      registerWrapper(target, wrapper, "MIXED");
    } catch (error) {
      reportError(`Registering the dnd5e wrapper for ${target}`, error);
    }
  }
}
