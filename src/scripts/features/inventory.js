/**
 * Move items and currency between two actors for the inventory manager windows.
 * @module
 */

/** @import { ManagerActor, ManagerActorSheet, ManagerCurrency, ManagerItem, ManagerItemDocument } from "../types.js" */

import { MODULE_ID, translationKey } from "../constants.js";
import { logger } from "../logger.js";

/** Item types that are never offered for transfer. */
const EXCLUDED_TYPES = new Set(["class", "subclass", "feat", "spell", "background", "race"]);

/** System data removed when an item is transferred to another actor. */
const RESET_PROPERTIES = ["attuned", "equipped", "prepared", "crew.value"];

/**
 * Restrict a number to an inclusive range.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Remove a dotted system property when it exists.
 * @param {Record<string, unknown>} system
 * @param {string} path
 * @returns {void}
 */
function deleteProperty(system, path) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.reduce((value, key) => (value && typeof value === "object" ? value[key] : null), system);
  if (parent && typeof parent === "object") delete parent[last];
}

/**
 * Notify the user about a blocked inventory operation.
 * @param {string} key - Localization key relative to the module namespace.
 * @returns {void}
 */
function notifyWarning(key) {
  ui.notifications?.warn(game.i18n.localize(translationKey(key)));
}

/**
 * Whether an item may be stowed in, or retrieved from, a storage actor.
 * @param {ManagerItemDocument} item
 * @returns {boolean}
 */
export function isValidItem(item) {
  if (game.system?.id === "dnd5e") {
    if (EXCLUDED_TYPES.has(item.type)) return false;
    const quantity = item.system?.quantity;
    if (typeof quantity === "number" && quantity < 1) return false;
  }

  // An item linked to another actor is already stored elsewhere.
  const uuid = item.flags?.[MODULE_ID]?.containerActorUuid;
  if (!uuid) return true;
  const linked = fromUuidSync(uuid);
  if (!linked) return true;
  // A container that (incorrectly) points at its own actor stays transferable.
  return linked === item.actor;
}

/**
 * List the transferable items of an actor, sorted by name.
 * @param {ManagerActor} actor
 * @returns {ManagerItem[]}
 */
export function listTransferableItems(actor) {
  return (actor?.items ?? [])
    .filter((item) => isValidItem(item))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => {
      const quantity = Number(item.system?.quantity ?? 1);
      return { item, quantity, showQty: quantity > 1 };
    });
}

/**
 * List the currency rows shared by both actors.
 * @param {ManagerActor} targetActor - The actor holding the displayed amounts.
 * @returns {ManagerCurrency[]}
 */
export function listCurrencies(targetActor) {
  const currencies = globalThis.CONFIG?.DND5E?.currencies ?? {};
  return Object.keys(currencies).map((key) => ({
    class: key,
    label: key.toUpperCase(),
    value: Number(targetActor?.system?.currency?.[key] ?? 0),
  }));
}

/**
 * Read the encumbrance values displayed for an actor.
 * @param {ManagerActor} actor
 * @returns {{value: number | null, max: number | null}}
 */
export function readEncumbrance(actor) {
  const encumbrance = actor?.system?.attributes?.encumbrance;
  return {
    value: Number.isFinite(encumbrance?.value) ? encumbrance.value : null,
    max: Number.isFinite(encumbrance?.max) ? encumbrance.max : null,
  };
}

/**
 * Build the data of the item created on the receiving actor.
 * @param {ManagerItemDocument} item - The transferred item.
 * @param {number} quantity - Stack size to create.
 * @returns {Record<string, unknown>}
 */
function prepareItemData(item, quantity) {
  const data = item.toObject();
  delete data._id;
  if (data.system) {
    data.system.quantity = quantity;
    for (const path of RESET_PROPERTIES) deleteProperty(data.system, path);
    // A container identifier from the source actor is meaningless on the target.
    delete data.system.container;
  }
  return data;
}

/**
 * Move part or all of an item stack to another actor.
 * @param {object} options
 * @param {ManagerActor} options.sourceActor - The actor holding the item.
 * @param {ManagerActor} options.targetActor - The actor receiving the item.
 * @param {ManagerItemDocument} options.item - The item or stack to move.
 * @param {number} options.quantity - Stack size to move.
 * @param {number} options.max - Current stack size of the item.
 * @returns {Promise<boolean>} Whether the transfer completed.
 */
export async function transferItem({ sourceActor, targetActor, item, quantity, max }) {
  if (!sourceActor || !targetActor || sourceActor === targetActor) return false;
  if (!item) return false;

  const amount = clamp(Math.trunc(quantity) || 1, 1, Math.max(max, 1));
  const itemData = prepareItemData(item, amount);
  const sheet = targetActor.sheet;

  // Reject item types the receiving actor cannot hold before changing anything.
  if (sheet?.constructor?.unsupportedItemTypes?.has?.(itemData.type)) {
    notifyWarning("Manager.CannotHoldItem");
    return false;
  }

  let handled = itemData;
  if (typeof sheet?._onDropSingleItem === "function") {
    handled = await sheet._onDropSingleItem(null, itemData);
  }

  // A false result means the system already created or merged the item.
  if (handled !== false) {
    const [created] = await targetActor.createEmbeddedDocuments("Item", [handled]);
    if (!created) return false;
  }

  if (amount >= max) await item.delete();
  else await item.update({ "system.quantity": max - amount });
  return true;
}

/**
 * Ask the user how much currency to move.
 * @param {object} options
 * @param {string} options.denom - Currency denomination key.
 * @param {string} options.content - Localized explanation of the current amounts.
 * @param {boolean} options.take - Whether the source actor receives the currency.
 * @returns {Promise<number | null>}
 */
async function promptCurrencyAmount({ denom, content, take }) {
  const amount = await foundry.applications.api.DialogV2.prompt({
    window: { title: game.i18n.localize(translationKey("Manager.AdjustCurrency")) },
    content: `<p>${content}</p>
      <div class="form-group">
        <label>${denom.toUpperCase()}</label>
        <div class="form-fields">
          <input type="number" name="amount" placeholder="${game.i18n.localize(
            translationKey(take ? "Manager.AdjustCurrencyTake" : "Manager.AdjustCurrencyStow"),
          )}" autofocus>
        </div>
      </div>`,
    ok: {
      label: game.i18n.localize(
        translationKey(take ? "Manager.AdjustCurrencyLabelTake" : "Manager.AdjustCurrencyLabelStow"),
      ),
      callback: (event, button) => button.form.elements.amount?.valueAsNumber ?? 0,
    },
    rejectClose: false,
  });
  return Number.isFinite(amount) ? amount : null;
}

/**
 * Move currency between the source actor and the target actor.
 * @param {object} options
 * @param {ManagerActor} options.sourceActor - The actor whose currency is displayed as the source.
 * @param {ManagerActor} options.targetActor - The actor holding the displayed amounts.
 * @param {string} options.denom - Currency denomination key.
 * @param {boolean} options.take - Whether the source actor receives the currency.
 * @returns {Promise<boolean>} Whether the currency changed.
 */
export async function adjustCurrency({ sourceActor, targetActor, denom, take }) {
  const sourceCoin = Number(sourceActor.system?.currency?.[denom] ?? 0);
  const targetCoin = Number(targetActor.system?.currency?.[denom] ?? 0);
  const available = take ? targetCoin : sourceCoin;
  if (!denom || available <= 0) return false;

  const content = game.i18n.format(translationKey("Manager.AdjustCurrencyContentAmounts"), {
    actor: sourceCoin,
    targetActorName: targetCoin,
    denom,
  });
  const amount = await promptCurrencyAmount({ denom, content, take });
  if (!amount) return false;

  const value = clamp(amount, 0, available);
  if (value <= 0) return false;

  const updates = take
    ? [
        { _id: targetActor.id, [`system.currency.${denom}`]: targetCoin - value },
        { _id: sourceActor.id, [`system.currency.${denom}`]: sourceCoin + value },
      ]
    : [
        { _id: sourceActor.id, [`system.currency.${denom}`]: sourceCoin - value },
        { _id: targetActor.id, [`system.currency.${denom}`]: targetCoin + value },
      ];
  await Actor.updateDocuments(updates);
  return true;
}

/**
 * Report an unexpected inventory failure.
 * @param {string} operation
 * @param {unknown} error
 * @returns {void}
 */
export function reportInventoryError(operation, error) {
  logger.error(operation, error);
  ui.notifications?.error(game.i18n.format(translationKey("Errors.Operation"), { operation }));
}
