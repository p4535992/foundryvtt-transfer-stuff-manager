/**
 * Render the window that moves items between an actor and a container actor.
 * @module
 */

/** @import { ManagerActor, ManagerContext, ManagerItemDocument } from "../types.js" */

import { MODULE_ID, MODULE_PATH } from "../constants.js";
import { listTransferableItems, readEncumbrance, reportInventoryError } from "../features/inventory.js";
import { InventoryManagerApplication } from "./inventory-manager.js";

/**
 * Window that moves items and currency between an actor and the actor linked to a container item.
 */
export class BackpackManager extends InventoryManagerApplication {
  static DEFAULT_OPTIONS = {
    ...InventoryManagerApplication.DEFAULT_OPTIONS,
    id: `${MODULE_ID}-backpack-{id}`,
    window: { ...InventoryManagerApplication.DEFAULT_OPTIONS.window, icon: "fa-solid fa-box-archive" },
    actions: {
      ...InventoryManagerApplication.DEFAULT_OPTIONS.actions,
      /** Delete the stowed item shown in a row after the system confirmation. */
      deleteItem: BackpackManager.deleteItem,
    },
  };

  static PARTS = {
    content: {
      template: `${MODULE_PATH}/templates/backpack-manager.hbs`,
      scrollable: [".storage"],
    },
  };

  /** The container item linking the source actor to the backpack actor. */
  item = null;

  /**
   * @param {object} options
   * @param {ManagerActor} options.actor - The actor whose inventory is displayed as the source.
   * @param {ManagerActor} options.targetActor - The actor acting as the backpack.
   * @param {ManagerItemDocument | null} [options.item] - The container item linking both actors.
   * @param {boolean} [options.hideOwnInventory] - Whether the source inventory is hidden.
   */
  constructor({ item = null, ...options } = {}) {
    super(options);
    this.item = item;
  }

  /**
   * Allow stowed items to be deleted from the backpack actor.
   * @param {Record<string, unknown>} options
   * @returns {Promise<ManagerContext>}
   */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    return { ...context, allowDelete: true };
  }

  /**
   * Show the container capacity instead of the backpack actor encumbrance.
   * @returns {Promise<{showCapacity: boolean, targetValue: number | null, targetMax: number | null, sourceValue: number | null, sourceMax: number | null}>}
   * @protected
   */
  async _prepareCapacity() {
    const source = readEncumbrance(this.actor);
    const container = await this.#containerCapacity();
    return {
      showCapacity: container.max !== null && container.value !== null,
      targetValue: container.value,
      targetMax: container.max,
      sourceValue: source.value,
      sourceMax: source.max,
    };
  }

  /**
   * Compute the load of the backpack actor against the capacity of the container item.
   * @returns {Promise<{value: number | null, max: number | null}>}
   */
  async #containerCapacity() {
    const capacity = this.item?.system?.capacity;
    if (!capacity) return { value: null, max: null };
    const items = listTransferableItems(this.targetActor).map((row) => row.item);
    if (capacity.count) {
      const value = items.reduce((total, item) => total + (Number(item.system?.quantity) || 0), 0);
      return { value, max: capacity.count };
    }
    if (capacity.weight?.value) {
      const units = capacity.weight.units;
      let weight = 0;
      for (const item of items) weight += Number(await item.system?.totalWeightIn?.(units)) || 0;
      return { value: weight + this.#coinWeight(units), max: capacity.weight.value };
    }
    return { value: null, max: null };
  }

  /**
   * Weight of the backpack actor currency expressed in the requested units.
   * @param {string} units - Weight units of the container capacity.
   * @returns {number}
   */
  #coinWeight(units) {
    if (!game.settings.get("dnd5e", "currencyWeight")) return 0;
    const coins = Object.values(this.targetActor?.system?.currency ?? {}).reduce(
      (total, value) => total + (Number(value) || 0),
      0,
    );
    if (!coins) return 0;
    const perWeight = game.dnd5e.settings.metricWeightUnits
      ? CONFIG.DND5E.encumbrance.currencyPerWeight.metric
      : CONFIG.DND5E.encumbrance.currencyPerWeight.imperial;
    const { convertWeight, defaultUnits } = game.dnd5e.utils;
    const converted = convertWeight(coins / perWeight, defaultUnits("weight"), { to: units, legacy: false });
    return Number(converted?.value) || 0;
  }

  /**
   * Delete the stowed item shown in a row after the system confirmation.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async deleteItem(event, target) {
    const { item } = this._resolveRow(target);
    if (!item) return;
    try {
      await item.deleteDialog();
    } catch (error) {
      reportInventoryError("Deleting an item", error);
    }
    await this.render();
  }
}
