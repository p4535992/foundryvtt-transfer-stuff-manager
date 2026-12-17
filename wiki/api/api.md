# Module API

Macros and other modules can access the API at `game.modules.get(MODULE_ID).api` after Foundry's `init` hook. In a running world, try this in the browser console. Use the ID from your module manifest if you have renamed the module.

```js
const api = game.modules.get("transfer-stuff").api;
await api.whenReady;
console.log(api.getStatus());
await api.openSettings();
```

## Editor support

From a checkout, run `npm ci` and `npm run types`. A JavaScript macro source at the checkout root can use the generated public interface through a JSDoc import.

```js
/** @param {typeof import("./.generated/types/src/scripts/api.js").moduleApi} api */
export async function inspectModule(api) {
    return (await api.whenReady).getStatus();
}
```

## Readiness and status

- `id`, `title`, and `version` identify the running module.
- `status` starts as `"initializing"` and becomes `"ready"` or `"failed"`. The boolean `ready` is true once initialization succeeds.
- `whenReady` resolves to the API instance on success. If initialization fails, it rejects with the same `Error` exposed by `error`. Before a failure, `error` is `null`.
- `getStatus()` returns a snapshot with `id`, `title`, `version`, `ready`, `status`, `socketActive`, and `socketProvider`. The provider is `"foundry"` while the service is active and `null` otherwise.
- `openSettings()` and its alias `open()` wait for readiness and return a promise for the rendered settings application.

An integration that starts before the module can register a listener for the module-specific ready hook. Foundry passes the initialized API to the callback.

```js
Hooks.once("transfer-stuff.ready", (api) => {
    console.log(api.getStatus());
});
```

## Inventory manager windows

Both methods wait for the requested actors, refuse a missing or identical pair, and require the receiving actor to be owned by the current user. They return the rendered window, or `null` when it cannot be shown. An already open window for the same actor pair is rendered again instead of being recreated.

- `renderManagerTransferStuff(actor, targetActor, options?)` opens the window that moves items and currency between the two actors. `actor` is the inventory displayed as the source and `targetActor` is the storage actor.
- `renderManagerBackpackManager(actor, backpack, options?)` opens the same window for an actor and the actor linked to a container item. `options` is passed to the application constructor.

```js
const actor = game.actors.getName("Aria");
const chest = game.actors.getName("Party Chest");
const window = await api.renderManagerTransferStuff(actor, chest);
```

## Remote calls

After `await api.whenReady`, use `api.socket` for named calls to other clients. The active service is also available at `game.modules.get(MODULE_ID).socket`. The built-in `getStatus` action returns the receiving client's status snapshot.

```js
const gmStatus = await api.socket.executeAsGM("getStatus", {}, { timeout: 5000 });
console.log(gmStatus);
```

- `executeAsGM(action, payload?, options?)` and `executeAsUser(action, userId, payload?, options?)` return a promise for one recipient's result. The GM call requires an active GM.
- `executeForUsers(action, userIds, payload?, options?)`, `executeForEveryone(action, payload?, options?)`, and `executeForOthers(action, payload?, options?)` return a promise for a map keyed by Foundry user, with a fulfilled or rejected result for each recipient.
- The payload defaults to `{}` and accepts a JSON object or array. Set `options.timeout` in milliseconds to limit how long the caller waits. Remote calls require Foundry's `QUERY_USER` permission and the action's authorization.

See the [runtime guide](../runtime.md) for action registration and authorization, and the [socketlib migration guide](../socketlib-migration.md) for the optional `api.socket.compat` interface.

## Documenting a derived module

Keep this page as the public API reference for your module. When you expose a method or remote action, document its name, arguments, result, readiness and permission requirements, and a working example.
