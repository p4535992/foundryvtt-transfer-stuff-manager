/**
 * Open the backpack manager and link container items to actor backpacks.
 * @module
 */

/** @import { ManagerActor, ManagerApplication, ManagerItemDocument } from "../../types.js" */

import { BackpackManager } from "../../applications/backpack-manager.js";
import { FLAGS, MODULE_ID, translationKey } from "../../constants.js";
import { logger } from "../../logger.js";

/**
 * Whether an item type can be linked to a backpack actor.
 * @param {ManagerItemDocument} item
 * @returns {boolean}
 */
export function isContainerItem(item) {
  return item?.type === "backpack" || item?.type === "container";
}

/**
 * Read the actor uuid stored on a container item.
 * @param {ManagerItemDocument} item
 * @returns {string}
 */
function containerActorUuid(item) {
  return item?.flags?.[MODULE_ID]?.[FLAGS.containerActorUuid] ?? "";
}

/**
 * Render the window that moves items between an actor and its backpack actor.
 * @param {object} options
 * @param {ManagerActor} options.actor - The actor whose inventory is displayed as the source.
 * @param {ManagerActor} options.backpack - The actor acting as the backpack.
 * @param {ManagerItemDocument | null} [options.item] - The container item linking both actors.
 * @param {Record<string, unknown>} [options.options] - Additional application options.
 * @returns {Promise<BackpackManager | null>} The open window, or null when it cannot be shown.
 */
export async function openBackpackManager({ actor, backpack, item = null, options = {} } = {}) {
  if (!actor || !backpack || actor === backpack) return null;
  if (!backpack.testUserPermission(game.user, "OWNER")) {
    ui.notifications?.warn(game.i18n.localize(translationKey("Manager.NotOwner")));
    return null;
  }

  const existing = foundry.applications.instances.get(BackpackManager.windowId(actor, backpack));
  if (existing) {
    await existing.render({ force: true });
    return existing;
  }

  const manager = new BackpackManager({ ...options, actor, targetActor: backpack, item });
  await manager.render({ force: true });
  return manager;
}

/**
 * Open the backpack manager linked to a container item, if any.
 * @param {ManagerItemDocument} item - The container item being used.
 * @returns {Promise<boolean>} Whether the use of the item was handled.
 */
export async function openBackpackForItem(item) {
  if (!isContainerItem(item)) return false;
  const uuid = containerActorUuid(item);
  if (!uuid) return false;

  const backpack = fromUuidSync(uuid);
  if (!(backpack instanceof Actor)) {
    ui.notifications?.warn(game.i18n.format(translationKey("Manager.UuidActorNotFound"), { item: item.name }));
    return false;
  }

  const actor = item.actor;
  if (!actor) return false;
  if (backpack === actor) {
    ui.notifications?.warn(game.i18n.localize(translationKey("Manager.CannotUseSelf")));
    return false;
  }

  return Boolean(await openBackpackManager({ actor, backpack, item }));
}

/**
 * Replace the use of a linked container item with the backpack manager.
 * @param {(...args: unknown[]) => Promise<unknown>} wrapped - The original use method.
 * @param {...unknown} args - Arguments of the wrapped method.
 * @returns {Promise<unknown>} False when the backpack manager handled the use.
 */
export async function handleContainerUse(wrapped, ...args) {
  if (await openBackpackForItem(this)) return false;
  return wrapped(...args);
}

/**
 * Find the form group after which the container actor field is inserted.
 * @param {HTMLElement} element - The rendered item sheet element.
 * @returns {HTMLElement | null}
 */
function findContainerAnchor(element) {
  const properties = element.querySelector('multi-checkbox[name="system.properties"]');
  if (properties) return properties.closest(".form-group");
  const legacy = element.querySelector('[name="system.properties.weightlessContents"]');
  if (legacy) return legacy.closest(".form-group");
  const capacity = element.querySelector('[name="system.capacity.count"]');
  if (capacity) return capacity.closest(".form-group");
  return null;
}

/**
 * Build the labeled input that stores the linked actor uuid.
 * @param {ManagerItemDocument} item - The container item being edited.
 * @param {string} name - The form field name.
 * @returns {HTMLDivElement}
 */
function buildContainerActorField(item, name) {
  const group = document.createElement("div");
  group.className = "form-group container-actor-field";

  const label = document.createElement("label");
  label.dataset.tooltip = game.i18n.localize(translationKey("Manager.PlaceUuidHere"));
  label.textContent = game.i18n.localize(translationKey("Manager.ContainerActor"));

  const fields = document.createElement("div");
  fields.className = "form-fields";

  const input = document.createElement("input");
  input.type = "text";
  input.name = name;
  input.value = containerActorUuid(item);
  input.placeholder = `Actor.${foundry.utils.randomID()}`;
  input.autocomplete = "off";

  fields.append(input);
  group.append(label, fields);
  return group;
}

/**
 * Add the container actor field to a rendered container item sheet.
 * @param {ManagerApplication} application - The rendered application.
 * @param {HTMLElement} element - The rendered application element.
 * @returns {void}
 */
export function renderContainerActorField(application, element) {
  const item = application?.document;
  if (item?.documentName !== "Item" || !isContainerItem(item)) return;
  if (!element?.querySelector) return;

  const name = `flags.${MODULE_ID}.${FLAGS.containerActorUuid}`;
  if (element.querySelector(`[name="${name}"]`)) return;

  const anchor = findContainerAnchor(element);
  if (!anchor) {
    logger.warn(game.i18n.localize(translationKey("Manager.NoAnchor")));
    return;
  }
  anchor.after(buildContainerActorField(item, name));
}
