/**
 * Render the shared window that moves items and currency between two actors.
 * @module
 */

/** @import { ManagerActor, ManagerContext, ManagerItemDocument } from "../types.js" */

import { MODULE_ID, translationKey } from "../constants.js";
import {
  adjustCurrency,
  listCurrencies,
  listTransferableItems,
  readEncumbrance,
  reportInventoryError,
  transferItem,
} from "../features/inventory.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Build the deterministic identifier of an ordered actor pair.
 * @param {ManagerActor} actor - The actor whose inventory is displayed as the source.
 * @param {ManagerActor} targetActor - The actor acting as the storage target.
 * @returns {string}
 */
export function actorPairKey(actor, targetActor) {
  return [actor?.uuid, targetActor?.uuid].filter(Boolean).join("-").replaceAll(".", "-");
}

/**
 * Base window shared by the transfer and backpack managers.
 */
export class InventoryManagerApplication extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-manager-{id}`,
    classes: [MODULE_ID, "inventory-manager"],
    tag: "section",
    position: { width: 450, height: 750 },
    window: { icon: "fa-solid fa-box-open", resizable: true },
    actions: {
      /** Close the manager window from its footer button. */
      closeManager: InventoryManagerApplication.closeManager,
      /** Collapse or expand a section from its header. */
      collapse: InventoryManagerApplication.toggleCollapse,
      /** Open the sheet of the item shown in a row. */
      openItem: InventoryManagerApplication.openItem,
      /** Adjust the requested quantity of a row. */
      stepQuantity: InventoryManagerApplication.stepQuantity,
      /** Move the requested quantity between both actors. */
      transferItem: InventoryManagerApplication.transferItem,
      /** Move currency between both actors. */
      adjustCurrency: InventoryManagerApplication.adjustCurrency,
    },
  };

  /**
   * Collapsed section state retained while the window stays open. Action handlers are declared as static methods
   * because they are referenced before instantiation, but the framework invokes them with the application instance as
   * `this`, so they read and write this instance state.
   */
  #collapsed = { target: false, source: false };

  /**
   * @param {object} options
   * @param {ManagerActor} options.actor - The actor whose inventory is displayed as the source.
   * @param {ManagerActor} options.targetActor - The actor acting as the storage target.
   * @param {boolean} [options.hideOwnInventory] - Whether the source inventory is hidden.
   */
  constructor({ actor, targetActor, hideOwnInventory = false, ...options } = {}) {
    super({ ...options, actor, targetActor });
    this.actor = actor;
    this.targetActor = targetActor;
    this.hideOwnInventory = hideOwnInventory === true;
  }

  /**
   * The HTML element identifier of the window for an actor pair.
   * @param {ManagerActor} actor - The actor whose inventory is displayed as the source.
   * @param {ManagerActor} targetActor - The actor acting as the storage target.
   * @returns {string}
   */
  static windowId(actor, targetActor) {
    return this.DEFAULT_OPTIONS.id.replace("{id}", actorPairKey(actor, targetActor));
  }

  /**
   * Keep one window per actor pair instead of a counter-based identifier.
   * @param {Record<string, unknown>} options
   * @returns {Record<string, unknown>}
   * @protected
   */
  _initializeApplicationOptions(options) {
    const initialized = super._initializeApplicationOptions(options);
    // The framework replaces the "{id}" placeholder of DEFAULT_OPTIONS.id with this unique identifier.
    initialized.uniqueId = actorPairKey(options.actor, options.targetActor);
    return initialized;
  }

  /**
   * Localized window title naming both actors.
   * @returns {string}
   */
  get title() {
    return game.i18n.format(translationKey("Manager.Title"), {
      actor: this.actor?.name ?? "",
      targetActorName: this.targetActor?.name ?? "",
    });
  }

  /**
   * Prepare the section contents, capacity and currency rows.
   * @param {Record<string, unknown>} options
   * @returns {Promise<ManagerContext>}
   */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    return {
      ...context,
      ...(await this._prepareCapacity()),
      labels: this._prepareLabels(),
      sourceName: this.actor?.name ?? "",
      targetName: this.targetActor?.name ?? "",
      hideOwnInventory: this.hideOwnInventory,
      collapsed: { ...this.#collapsed },
      items: listTransferableItems(this.actor),
      stowed: listTransferableItems(this.targetActor),
      currencies: listCurrencies(this.targetActor),
      allowDelete: false,
    };
  }

  /**
   * Localization keys used by the shared template.
   * @returns {Record<string, string>}
   * @protected
   */
  _prepareLabels() {
    return {
      currencies: translationKey("Manager.Currencies"),
      inventory: translationKey("Manager.Inventory"),
      stowed: translationKey("Manager.Stowed"),
      close: translationKey("Manager.Close"),
      openItem: translationKey("Manager.OpenItem"),
      retrieve: translationKey("Manager.Retrieve"),
      stow: translationKey("Manager.Stow"),
      deleteItem: translationKey("Manager.DeleteItem"),
      less: translationKey("Manager.DecreaseQuantity"),
      more: translationKey("Manager.IncreaseQuantity"),
      takeCurrency: translationKey("Manager.AdjustCurrencyLabelTake"),
      stowCurrency: translationKey("Manager.AdjustCurrencyLabelStow"),
      capacity: translationKey("Manager.Capacity"),
    };
  }

  /**
   * Read the capacity values shown in the section headers.
   * @returns {Promise<{showCapacity: boolean, targetValue: number | null, targetMax: number | null, sourceValue: number | null, sourceMax: number | null}>}
   * @protected
   */
  async _prepareCapacity() {
    const target = readEncumbrance(this.targetActor);
    const source = readEncumbrance(this.actor);
    return {
      showCapacity: Boolean(target.max) && target.value !== null && target.value >= 0,
      targetValue: target.value,
      targetMax: target.max,
      sourceValue: source.value,
      sourceMax: source.max,
    };
  }

  /**
   * Make the collapsible section headers reachable from the keyboard after each render.
   * @param {Record<string, unknown>} context
   * @param {Record<string, unknown>} options
   * @returns {void}
   * @protected
   */
  _onRender(context, options) {
    super._onRender(context, options);
    for (const header of this.element?.querySelectorAll('[data-action="collapse"]') ?? []) {
      header.setAttribute("role", "button");
      header.setAttribute("tabindex", "0");
      header.setAttribute("aria-expanded", String(!header.classList.contains("collapsed")));
      header.addEventListener("keydown", (event) => this.#onCollapseKeyDown(event, header));
    }
  }

  /**
   * Activate a focused section header with the keyboard.
   * @param {KeyboardEvent} event
   * @param {HTMLElement} header
   * @returns {void}
   */
  #onCollapseKeyDown(event, header) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this.constructor.toggleCollapse.call(this, event, header);
  }

  /**
   * Read the item and requested quantity of the row containing an action target.
   * @param {HTMLElement} target
   * @returns {{item: ManagerItemDocument | null, quantity: number, max: number}}
   * @protected
   */
  _resolveRow(target) {
    const row = target.closest(".item");
    const uuid = row?.querySelector(".item-details")?.dataset.uuid ?? "";
    const field = row?.querySelector("input.current");
    const max = Math.max(Number(field?.dataset.max) || 1, 1);
    const quantity = Math.min(Math.max(Number(field?.value) || 1, 1), max);
    return { item: uuid ? fromUuidSync(uuid) : null, quantity, max };
  }

  /**
   * Close the manager window.
   * @returns {Promise<void>}
   */
  static async closeManager() {
    await this.close();
  }

  /**
   * Toggle the collapsed state of a section header.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {void}
   */
  static toggleCollapse(event, target) {
    const section = target.dataset.section;
    if (!(section in this.#collapsed)) return;
    this.#collapsed[section] = !this.#collapsed[section];
    target.classList.toggle("collapsed", this.#collapsed[section]);
    target.setAttribute("aria-expanded", String(!this.#collapsed[section]));
  }

  /**
   * Open the sheet of the item shown in a row.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {void}
   */
  static openItem(event, target) {
    this._resolveRow(target).item?.sheet?.render({ force: true });
  }

  /**
   * Adjust the quantity field of a row before the transfer.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {void}
   */
  static stepQuantity(event, target) {
    const field = target.closest(".item")?.querySelector("input.current");
    if (!field) return;
    const max = Math.max(Number(field.dataset.max) || 1, 1);
    const value = Number(field.value) || 1;
    const step = event.ctrlKey ? 50 : event.shiftKey ? 5 : 1;
    const next = target.dataset.step === "more" ? value + step : value - step;
    field.value = String(Math.min(Math.max(next, 1), max));
  }

  /**
   * Move the requested quantity between the viewing actor and the storage actor.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async transferItem(event, target) {
    const { item, quantity, max } = this._resolveRow(target);
    const retrieve = target.dataset.direction === "retrieve";
    try {
      await transferItem({
        sourceActor: retrieve ? this.targetActor : this.actor,
        targetActor: retrieve ? this.actor : this.targetActor,
        item,
        quantity,
        max,
      });
    } catch (error) {
      reportInventoryError("Transferring an item", error);
    }
    await this.render();
  }

  /**
   * Move currency between the viewing actor and the storage actor.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   */
  static async adjustCurrency(event, target) {
    const denom = target.closest(".currency-item")?.dataset.denom ?? "";
    try {
      await adjustCurrency({
        sourceActor: this.actor,
        targetActor: this.targetActor,
        denom,
        take: target.dataset.take === "true",
      });
    } catch (error) {
      reportInventoryError("Adjusting currency", error);
    }
    await this.render();
  }
}
