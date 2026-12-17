/**
 * Open the transfer manager and intercept item drops between actors.
 * @module
 */

/** @import { ManagerActor, ManagerItemDocument } from "../../types.js" */

import { TransferStuffManager } from "../../applications/transfer-stuff-manager.js";
import { translationKey } from "../../constants.js";
import { getSetting } from "../../settings.js";

/**
 * Whether the transfer manager replaces item drops onto this actor's sheet.
 * @param {ManagerActor} actor - The actor whose sheet receives the drop.
 * @returns {boolean}
 */
export function isTransferEnabledFor(actor) {
  if (game.system?.id !== "dnd5e") return false;
  if (actor?.type === "character") return game.user?.isGM ? Boolean(getSetting("enableEvenForGM")) : true;
  if (actor?.type === "npc") return Boolean(getSetting("enableForNpc"));
  if (actor?.type === "vehicle") return Boolean(getSetting("enableForVehicle"));
  return false;
}

/**
 * Render the window that moves items between two actors.
 * @param {object} options
 * @param {ManagerActor} options.actor - The actor whose inventory is displayed as the source.
 * @param {ManagerActor} options.targetActor - The actor acting as the storage target.
 * @param {Record<string, unknown>} [options.options] - Additional application options.
 * @returns {Promise<TransferStuffManager | null>} The open window, or null when it cannot be shown.
 */
export async function openTransferStuffManager({ actor, targetActor, options = {} } = {}) {
  if (!actor || !targetActor || actor === targetActor) return null;
  if (!targetActor.testUserPermission(game.user, "OWNER")) {
    ui.notifications?.warn(game.i18n.localize(translationKey("Manager.NotOwner")));
    return null;
  }

  const existing = foundry.applications.instances.get(TransferStuffManager.windowId(actor, targetActor));
  if (existing) {
    await existing.render({ force: true });
    return existing;
  }

  const manager = new TransferStuffManager({ ...options, actor, targetActor });
  await manager.render({ force: true });
  return manager;
}

/**
 * Replace a drop of an item owned by another actor with the transfer manager.
 * @param {(...args: unknown[]) => Promise<unknown>} wrapped - The original drop handler.
 * @param {DragEvent} event - The concluding drop event.
 * @param {ManagerItemDocument} item - The dropped item document.
 * @param {...unknown} rest - Remaining arguments of the wrapped method.
 * @returns {Promise<unknown>} False when the transfer manager handled the drop.
 */
export async function handleActorItemDrop(wrapped, event, item, ...rest) {
  const targetActor = this?.actor;
  const sourceActor = item?.actor ?? null;
  if (!targetActor || !sourceActor || sourceActor === targetActor) return wrapped(event, item, ...rest);
  if (event?._behavior === "none") return wrapped(event, item, ...rest);
  if (!isTransferEnabledFor(targetActor)) return wrapped(event, item, ...rest);

  const manager = await openTransferStuffManager({ actor: sourceActor, targetActor });
  if (!manager) return wrapped(event, item, ...rest);
  return false;
}
