# Transfer Stuff

# The project has been moved here: [Item Piles QoL](https://github.com/p4535992/foundryvtt-item-piles-qol)
# There are so many alternatives available for this module—including some very advanced ones—that I prefer to create a multi-system solution dedicated to item piles, which is actually missing.

A list of modules to handle **moving** items between sheets you own and **trading with confirmation** between players.

## Free Options

* **Gift Item** *(Free — D&D 5e)*

  * Direct transfer of items and currency via right-click (*Give to…*), dedicated button, or drag & drop onto a token.

  * Handles consumable stacks, containers, and leaves weapons/armor unequipped.

  * Supports a recipient-side confirmation/acceptance prompt (can be disabled in settings).

  * Link: [Gift Item on Foundry VTT](https://foundryvtt.com/packages/gift-item)

* **Item Piles** *(Free — System-agnostic)*

  * Allows both moving items between actors you own and **real-time player trading** with a negotiation and confirmation window (*Accept / Decline*).

  * Supports D&D 5e, PF2e, and many other systems.

  * Link: [Item Piles on Foundry VTT](https://foundryvtt.com/packages/item-piles) · [GitHub](https://github.com/fantasycalendar/FoundryVTT-ItemPiles)

* **Droplet** *(Free — Lightweight)*

  * A drag & drop focused module that turns dropping items onto sheets into a true transfer (*move*).

  * Lets you configure player transfer rules and prompt for the quantity to move.

  * Link: [Droplet on Foundry VTT](https://foundryvtt.com/packages/droplet)

* **Give Items Between Players** *(Free — D&D 5e v4+ / Foundry v13)*

  * Adds a trade/give icon next to items and currency on ApplicationV2 sheets to send them while selecting the quantity.

## Premium Options

* **Traffick: Trade & Barter Overhaul** *(Premium — Bakshi's Bazaar, D&D 5e)*

  * Includes *Inventory Drag Tools* to perform direct **moves** (instead of *copies*) between your sheets and automatically merge stacks.

  * Offers a complete **trading system (Trade)** with bilateral proposals and acceptance for other players.

  * Link: [Traffick on Foundry VTT](https://foundryvtt.com/packages/traffick)

* **FileSmith** *(Premium — Bakshi's Bazaar, D&D 5e / Tidy 5e / PF2e)*

  * Designed for organizing inventories across **sheets you own**: multi-select, drag & drop with a **Move / Copy** choice, and quantity selection per stack (including inside containers).

  * Does not include a player-to-player trading system with acceptance prompts.

  * Link: [Bakshi's Bazaar Creator Page](https://foundryvtt.com/creators/bakshis-bazaar/)

![Latest Release Download Count](https://img.shields.io/github/downloads/p4535992/foundryvtt-transfer-stuff/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)
[![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Ffoundryvtt-transfer-stuff&colorB=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=foundryvtt-transfer-stuff)
![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-transfer-stuff%2Fmain%2Fsrc%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=orange&style=for-the-badge)
![Latest Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-transfer-stuff%2Fmain%2Fsrc%2Fmodule.json&label=Latest%20Release&prefix=v&query=$.version&colorB=red&style=for-the-badge)
[![Foundry Hub Endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Ffoundryvtt-transfer-stuff%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/foundryvtt-transfer-stuff/)
![GitHub all releases](https://img.shields.io/github/downloads/p4535992/foundryvtt-transfer-stuff/total?style=for-the-badge)

[![JavaScript](https://img.shields.io/badge/source-JavaScript-f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/build-Vite-646cff)](https://vite.dev/guide/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<!--
Maintainers and AI assistants, keep this README focused on using the module.
Follow wiki/development.md#readme-guidelines for all projects based on this template.
-->

## Summary

Transfer Stuff moves items and currency between actors instead of copying them. Dropping an item owned by another actor onto a character sheet opens a manager window that lists both inventories, so the transfer is completed in one place with the requested quantity.

The module targets Foundry VTT 14 and the D&D 5e system. It includes a settings window, a public API for macros and integrations, and support for communication between players and the GM.

[Browse the guides](wiki/README.md) · [Explore the API](wiki/api/api.md) · [Runtime notes](wiki/runtime.md)

## Features

- **Transfer Stuff** — dropping an item owned by another actor onto a sheet opens a window that moves the requested quantity between both actors, with currency rows and encumbrance values for each side.
- **Backpack Manager** — a container item can store the UUID of an actor that acts as its backpack. Using the container, or editing it, opens the same window bound to that actor, with container capacity and an optional delete action for stowed items.
- **Settings** — the sheet integration can be enabled for NPCs, for vehicles, and for GMs handling character sheets.
- Players can turn on diagnostic logging for their own client from the module settings.
- GMs can choose **Configure Settings → Transfer Stuff → Reset settings to default**. After confirmation, Foundry resets the module’s visible world settings and the current user’s personal settings.
- Macros and integrations can check whether the module is ready, open its settings and request status from the GM.
- The module supports optional [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper) integration and works without it.

## Installation

Use Foundry’s add-on browser when the module is listed there. You can also install it manually.

1. Copy the [module manifest URL](https://raw.githubusercontent.com/p4535992/foundryvtt-transfer-stuff/main/src/module.json). For a specific release, use the link to its `module.json` asset.
2. Open **Setup → Add-on Modules → Install Module** in Foundry.
3. Paste the link into **Manifest URL** and select **Install**.
4. Open your world and enable the module under **Manage Modules**.

For an offline installation, extract the release’s `module.zip` into `Data/modules/` and enable the module in your world.

## Issues

To report a bug or request a feature, visit the project’s [GitHub Issues page](https://github.com/p4535992/foundryvtt-transfer-stuff/issues) and search for similar issues. If you don’t find a match, select **New issue**.

## License

See **[Third-party notices](THIRD_PARTY_NOTICES.md)** for the shim’s MIT notice, the optional module’s LGPLv3 license, and Foundry’s platform terms.

- **Transfer Stuff** — MIT License. Authors: playest, Zhell, and p4535992. See the [project license](LICENSE).
- **Module template** — MIT License. Copyright (c) 2025 Derek Fredrickson. See the [project license](LICENSE).
- **Bundled libWrapper shim** — MIT License. Copyright © 2021 fvtt-lib-wrapper Rui Pinheiro. See the [upstream shim license](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE).
- **Optional libWrapper module** — the separately installed library uses the GNU Lesser General Public License, version 3. See the [libWrapper project](https://github.com/ruipin/fvtt-lib-wrapper) and its [license](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE).
- **Foundry Virtual Tabletop** — the platform has its own [End User License Agreement](https://foundryvtt.com/article/license/), including the Limited License for Package Development.

Keep the licenses and attribution notices with any copy you distribute.

### MIT terms for the template and bundled shim

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
