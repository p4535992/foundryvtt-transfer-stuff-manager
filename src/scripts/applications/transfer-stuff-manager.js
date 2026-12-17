/**
 * Render the window that moves items between two actors.
 * @module
 */

import { MODULE_PATH } from "../constants.js";
import { InventoryManagerApplication } from "./inventory-manager.js";

/**
 * Window that moves items and currency between the viewing actor and a storage actor.
 */
export class TransferStuffManager extends InventoryManagerApplication {
  static PARTS = {
    content: {
      template: `${MODULE_PATH}/templates/transfer-manager.hbs`,
      scrollable: [".storage"],
    },
  };
}
