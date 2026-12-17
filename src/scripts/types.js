/**
 * Types shared by the module API, settings application and native Foundry query service.
 * @module
 */

/**
 * Status of the module lifecycle.
 * @typedef {"initializing" | "ready" | "failed"} LifecycleStatus
 */

/**
 * Diagnostics reported by both local and remote getStatus.
 * @typedef {{id: string, title: string, version: string, ready: boolean, status: LifecycleStatus, socketActive: boolean, socketProvider: string | null}} ModuleStatus
 */

/**
 * Values accepted by the native Foundry query transport.
 * @typedef {null | boolean | number | string | JsonValue[] | {[key: string]: JsonValue}} JsonValue
 */

/**
 * Query payload at the transport boundary.
 * @typedef {{[key: string]: JsonValue} | JsonValue[]} JsonPayload
 */

/**
 * Client-side query timeout in milliseconds.
 * @typedef {{timeout?: number}} QueryOptions
 */

/**
 * User identity supplied by Foundry to an action receiver.
 * @typedef {{id: string, name?: string, isGM: boolean, active: boolean}} QueryUser
 */

/**
 * Canonical sender context supplied to a native action.
 * @typedef {{user: QueryUser}} QueryContext
 */

/**
 * Select the result type of a built-in or custom action.
 * @template {string} A
 * @typedef {A extends "getStatus" ? ModuleStatus : JsonValue} QueryResult
 */

/**
 * Active recipients and individual outcomes returned by Foundry queryMany.
 * @template T
 * @typedef {Map<QueryUser, PromiseSettledResult<T>>} UserResults
 */

/**
 * @callback QueryHandler - Receive a validated JSON payload and the canonical sender.
 * @param {JsonPayload} payload - Action data.
 * @param {QueryContext} context - Sender supplied by Foundry.
 * @returns {JsonValue | Promise<JsonValue>}
 */

/**
 * @callback Authorize - Authorize a native request before its handler runs.
 * @param {QueryUser} user - Authenticated sender.
 * @param {JsonPayload} payload - Validated action data.
 * @returns {boolean | Promise<boolean>}
 */

/**
 * Receive positional arguments on the compatibility adapter.
 * @typedef {(this: {socketdata: {userId: string}}, ...args: JsonValue[]) => JsonValue | void | Promise<JsonValue | void>} CompatHandler - Invoke a positional handler with the authenticated sender ID.
 */

/**
 * Observer for a failed compatibility broadcast.
 * @typedef {{method: string, action: string, userId?: string}} BroadcastContext
 */

/**
 * Public operations of the rendered settings window.
 * @typedef {object} SettingsView
 * @property {string} id - Application identifier.
 * @property {boolean} rendered - Whether the window is open.
 * @property {(options?: {force?: boolean}) => Promise<unknown>} render - Render or refresh the application.
 * @property {() => Promise<unknown>} close - Close the application.
 */

/**
 * Data consumed by the diagnostics template.
 * @typedef {{moduleTitle: string, version: string, icon: string, enabled: boolean, issueTrackerUrl: string | null, labels: Record<string, string>}} SettingsContext
 */

/**
 * Foundry module record with separate runtime aliases and serialized metadata.
 * @typedef {object} ModuleRecord
 * @property {string} id - Module identifier.
 * @property {string} version - Installed version.
 * @property {typeof import("./api.js").moduleApi} [api] - Macro API installed during init.
 * @property {boolean | import("./socket/module-socket.js").ModuleSocket} socket - Manifest flag before activation or runtime query service.
 * @property {(source?: boolean) => {socket: boolean}} toObject - Read serialized data, including the original socket flag.
 * @property {() => {socket: boolean}} toJSON - Return JSON-compatible manifest data.
 */

/**
 * Active Foundry user targeted by a native query.
 * @typedef {object} TransportUser
 * @property {string} id - World user identifier.
 * @property {string} [name] - Display name.
 * @property {boolean} isGM - Whether the user is a GM.
 * @property {boolean} active - Whether the user is connected.
 * @property {(permission: string) => boolean} can - Check a named Foundry permission.
 * @property {(name: string, payload: JsonPayload, options: QueryOptions) => Promise<JsonValue>} query - Send a named query to this user.
 */

/**
 * Foundry world state used to select recipients.
 * @typedef {object} QueryGame
 * @property {TransportUser} user - Local caller.
 * @property {QueryUsers} users - World user collection.
 */

/**
 * Optional bindings for the native transport.
 * @typedef {object} SocketEnvironment
 * @property {string} [moduleId] - Namespace for registered actions.
 * @property {number} [timeout] - Default query timeout in milliseconds.
 * @property {() => QueryGame} [getGame] - Resolve the active world.
 * @property {() => {queries: Record<string, unknown>}} [getConfig] - Resolve the native query registry.
 * @property {() => UserQueryClass} [getUserClass] - Resolve the Foundry class implementing multi-user queries.
 */

/**
 * Query validated on the sending client.
 * @typedef {{game: QueryGame, name: string, options: QueryOptions}} PreparedQuery
 */

/**
 * Registry entry retained to verify ownership at removal.
 * @typedef {{name: string, handler: QueryHandler, authorize: Authorize, receiver: QueryHandler, registry: Record<string, unknown>, descriptor?: PropertyDescriptor}} QueryRegistration
 */

/**
 * Association between a positional handler and its native receiver.
 * @typedef {{name: string, action: string, handler: CompatHandler, receiver: QueryHandler}} CompatRegistration
 */

/**
 * User collection methods used for native query routing.
 * @typedef {object} QueryUsers
 * @property {TransportUser | null} [activeGM] - Primary active GM.
 * @property {(id: string) => TransportUser | undefined} get - Resolve a user by ID.
 * @property {(predicate: (user: TransportUser) => boolean) => TransportUser[]} filter - Select recipients.
 */

/**
 * Static native user query API provided by Foundry.
 * @typedef {object} UserQueryClass
 * @property {(users: TransportUser[], name: string, payload: JsonPayload, options: QueryOptions) => Promise<UserResults<JsonValue>>} queryMany - Dispatch one query to multiple users and collect their outcomes.
 */

/**
 * Settings application constructor returned by the Foundry Handlebars mixin.
 * @typedef {new (options?: Record<string, unknown>) => SettingsView} SettingsApplicationConstructor
 */

/**
 * Public operations of a rendered inventory manager window.
 * @typedef {object} ManagerView
 * @property {string} id - Application identifier.
 * @property {boolean} rendered - Whether the window is open.
 * @property {(options?: {force?: boolean}) => Promise<unknown>} render - Render or refresh the application.
 * @property {() => Promise<unknown>} close - Close the application.
 * @property {() => void} bringToFront - Raise the window above the other applications.
 */

/**
 * System data read from a dnd5e item by the inventory manager.
 * @typedef {object} ManagerItemSystem
 * @property {number} [quantity] - Current stack size.
 * @property {string | null} [container] - Identifier of the containing item.
 * @property {{count?: number, weight?: {value?: number, units?: string}}} [capacity] - Container capacity.
 * @property {(units: string) => number | Promise<number>} [totalWeightIn] - Weight expressed in the requested units.
 */

/**
 * Rendered sheet of a document handled by the inventory manager.
 * @typedef {object} ManagerSheet
 * @property {(options?: object) => unknown} render - Render the sheet, optionally forcing a refresh.
 */

/**
 * Foundry item document handled by the inventory manager windows.
 * @typedef {object} ManagerItemDocument
 * @property {string} id - Document identifier.
 * @property {string} uuid - Document UUID.
 * @property {string} name - Displayed name.
 * @property {string} type - Item type key.
 * @property {string} img - Icon path.
 * @property {string} [documentName] - Document type name.
 * @property {ManagerActor | null} actor - Actor owning the item, if any.
 * @property {Record<string, Record<string, unknown>>} flags - Document flags.
 * @property {ManagerItemSystem} system - System data of the item.
 * @property {ManagerSheet | null} sheet - Rendered item sheet, if any.
 * @property {() => object} toObject - Serialize the item for another actor.
 * @property {() => Promise<unknown>} delete - Delete the item document.
 * @property {(data: object) => Promise<unknown>} update - Update the item document.
 * @property {() => Promise<unknown>} deleteDialog - Delete the item after a system confirmation.
 */

/**
 * System data read from a dnd5e actor by the inventory manager.
 * @typedef {object} ManagerActorSystem
 * @property {{encumbrance?: {value?: number, max?: number}}} [attributes] - Encumbrance values shown in the headers.
 * @property {Record<string, number>} [currency] - Currency amounts by denomination.
 */

/**
 * Actor sheet surface used when the system prepares a transferred item.
 * @typedef {object} ManagerActorSheet
 * @property {{unsupportedItemTypes?: Set<string>}} constructor - Statics of the sheet class.
 * @property {(event: DragEvent | null, itemData: object) => Promise<object | boolean>} [_onDropSingleItem] - System
 *   preparation of a dropped item.
 */

/**
 * Foundry actor document handled by the inventory manager windows.
 * @typedef {object} ManagerActor
 * @property {string} id - Document identifier.
 * @property {string} uuid - Document UUID.
 * @property {string} name - Displayed name.
 * @property {string} type - Actor type key.
 * @property {ManagerItemDocument[]} items - Embedded items of the actor.
 * @property {ManagerActorSystem} system - System data of the actor.
 * @property {ManagerActorSheet | null} sheet - Rendered actor sheet, if any.
 * @property {(user: object, permission: string) => boolean} testUserPermission - Check a user permission.
 * @property {(type: string, data: object[]) => Promise<ManagerItemDocument[]>} createEmbeddedDocuments - Create embedded
 *   documents.
 */

/**
 * Rendered application that may display an item sheet.
 * @typedef {object} ManagerApplication
 * @property {ManagerItemDocument | null} [document] - Document displayed by the application.
 */

/**
 * One transferable item row shown in an inventory manager window.
 * @typedef {object} ManagerItem
 * @property {ManagerItemDocument} item - The item document.
 * @property {number} quantity - Current stack size.
 * @property {boolean} showQty - Whether the stack size is displayed.
 */

/**
 * One currency row shown in an inventory manager window.
 * @typedef {object} ManagerCurrency
 * @property {string} class - Currency denomination key.
 * @property {string} label - Displayed denomination label.
 * @property {number} value - Amount held by the target actor.
 */

/**
 * Capacity information displayed in the manager headers.
 * @typedef {object} ManagerCapacity
 * @property {boolean} show - Whether the target capacity is displayed.
 * @property {number | null} value - Current target load.
 * @property {number | null} max - Maximum target load.
 * @property {number | null} sourceValue - Current source load.
 * @property {number | null} sourceMax - Maximum source load.
 */

/**
 * Data consumed by the inventory manager template.
 * @typedef {object} ManagerContext
 * @property {Record<string, string>} labels - Localized section headings.
 * @property {string} targetName - Target actor name.
 * @property {string} sourceName - Source actor name.
 * @property {boolean} hideOwnInventory - Whether the source inventory is hidden.
 * @property {{target: boolean, source: boolean}} collapsed - Collapsed section state.
 * @property {boolean} showCapacity - Whether the target capacity is displayed.
 * @property {number | null} targetValue - Current target load.
 * @property {number | null} targetMax - Maximum target load.
 * @property {number | null} sourceValue - Current source load.
 * @property {number | null} sourceMax - Maximum source load.
 * @property {ManagerItem[]} items - Items held by the source actor.
 * @property {ManagerItem[]} stowed - Items held by the target actor.
 * @property {ManagerCurrency[]} currencies - Currency rows for both actors.
 * @property {boolean} allowDelete - Whether stowed items can be deleted.
 */

export {};
