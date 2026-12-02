# Procedural Map System

## Overview

The map is a procedurally generated, coordinate-based tile system. Rather than generating an entire map at initialization, tiles are created as needed and stored for later access. Tiles can also be generated manually to create predefined locations.

Each tile is an independent object containing its coordinates, structures, state, and interaction methods. Specialized tile types inherit from `TileNode`. The pipe system uses the tile grid as an implicit graph and maintains a separate logical network to avoid traversing every pipe whenever a connection is established.

## Map Generation and Storage

The map begins with `TileNode.baseTile` at `(0, 0)`. All generated tiles are stored in `TileNode.tileArr`, a sparse dictionary indexed by coordinate pairs rather than a conventional array.

```js
TileNode.tileArr = {};
TileNode.baseTile = new TileNode(0, 0);
```

A tile at `(5, -3)` is stored under the key `"5,-3"`. Both positive and negative coordinates are supported without allocating unused positions. Coordinate lookup takes expected O(1) time and map storage is O(n), where n is the number of generated tiles.

### Automatic Generation

```js
var tile = TileNode.getTile(5, -3);
```

`getTile(x, y)` returns an existing tile or calls `generateTile(x, y)` if none exists. The constructor registers the new object in `tileArr`. `generateTile()` also checks for an existing tile before creating one, preventing accidental replacement during procedural generation.

| Tile type | Generation probability |
| --- | ---: |
| Standard desert (`TileNode`) | 70% |
| `TownTile` | 20% |
| `CampTile` | 5% |
| `GuardTile` | 5% |

Generation uses `Math.random()` on first access and is not seeded by coordinates. Generated tiles remain in memory for the current session. The initialization code currently generates a 10 × 10 test region; the map is not restricted to that region.

### Manual Generation

All tile constructors take two arguments, `x` and `y`, representing grid coordinates relative to the origin.

```js
var desert = new TileNode(0, 1);
var town = new TownTile(5, 3);
var camp = new CampTile(-2, 4);
var guard = new GuardTile(3, -2);
```

Manual generation bypasses random tile selection and is useful for creating starting areas, settlements, scripted events, and debug maps. The base constructor automatically registers each tile in `TileNode.tileArr`; no separate insertion or neighbor-linking operation is required.

```js
var town = new TownTile(5, 3);
TileNode.getTile(5, 3) === town; // true
```

| Operation | Behavior |
| --- | --- |
| `new TileNode(x, y)` | Creates a standard tile. |
| `new TownTile(x, y)` | Creates a town. |
| `new CampTile(x, y)` | Creates a camp. |
| `new GuardTile(x, y)` | Creates a guardpost. |
| `TileNode.generateTile(x, y)` | Returns an existing tile or randomly creates one. |
| `TileNode.getTile(x, y)` | Retrieves or generates a tile at the given coordinates. |

**Important:** Unlike `generateTile()`, directly calling a constructor at an occupied coordinate overwrites the dictionary entry. Existing references, including network references, are not automatically repaired. Only use manual constructors at unoccupied coordinates unless replacement has been handled explicitly. Creating a tile initializes its data; it does not automatically render it or load a scene.

## TileNode

`TileNode` is the base constructor for all tile types. It initializes the tile's state and registers the instance in the map.

```js
var TileNode = function(x, y) {
    this.x = x;
    this.y = y;
    this.dug = false;
    this.buildList = [];
    this.pipeNetwork = null;
    this.pipeSource = null;
    this.searchId = 0;
    this.searchGroup = 0;
    this.tileType = "default";
    TileNode.tileArr[x + "," + y] = this;
};
```

### Properties

| Property | Description |
| --- | --- |
| `x`, `y` | Grid coordinates. |
| `dug` | Whether the tile has been excavated. |
| `buildList` | Array of structures present on the tile. A well is represented by `"well"`. |
| `tileType` | Type identifier: `default`, `town`, `camp`, or `guardpost`. |
| `pipeNetwork` | Reference to a logical pipe network, or `null` if no pipe exists. |
| `pipeSource` | Reference to this tile's notable-list node, or `null` for ordinary or unpiped tiles. |
| `searchId` | Identifies the last pipe repair search that visited this tile. |
| `searchGroup` | Identifies the initial search group during pipe repair. |
| `sprite` | Graphical representation assigned by `dig()`. |

### Static Properties and Methods

These belong to the constructor itself and are shared across the map.

| Member | Description |
| --- | --- |
| `TileNode.tileArr` | Dictionary of generated tiles. |
| `TileNode.baseTile` | Initial tile at `(0, 0)`. |
| `TileNode.getTile(x, y)` | Retrieves or generates a tile. |
| `TileNode.generateTile(x, y)` | Selects a random tile type if the coordinates are unoccupied. |
| `TileNode.PipeNetwork` | Constructor for the logical pipe network. |
| `TileNode.searchId` | Counter incremented for each pipe removal search. |

### Instance Methods

These are shared through `TileNode.prototype`.

| Method | Behavior |
| --- | --- |
| `nextX()` | Retrieves or generates `(x+1, y)`. |
| `prevX()` | Retrieves or generates `(x-1, y)`. |
| `nextY()` | Retrieves or generates `(x, y+1)`. |
| `prevY()` | Retrieves or generates `(x, y-1)`. |
| `dig()` | Marks the tile as excavated and attempts resource discovery. |
| `placepipe()` | Places a pipe and merges neighboring networks. |
| `breakPipe()` | Removes a pipe and repairs connectivity as needed. |
| `sourceLinked()` | Returns the connected notable tiles, or `false` if unpiped. |
| `updatePipeSource()` | Registers a newly discovered well in an existing network. |
| `OnInteract()` | Handles interaction; specialized tiles may override it. |

Directional methods call `getTile()` directly. Tiles behave like nodes of a two-dimensional linked grid, but explicit neighbor pointers are unnecessary because the sparse dictionary provides direct coordinate lookup.

```js
var tile = TileNode.getTile(0, 0);
var neighbor = tile.nextX().nextY(); // (1, 1)
neighbor.OnInteract();
```

## Specialized Tile Types

### TownTile

Represents a settlement and assigns `tileType = "town"`. The method `wellCount()` returns the number of distinct connected tiles containing wells, or zero if the town has no pipe. This value is derived from the network representative, not stored separately on each town.

```js
var town = new TownTile(10, 3);
town.placepipe();
if (town.wellCount() > 0) {
    town.OnInteract();
}
```

`OnInteract()` currently checks water access, but the actual town interaction logic is still a placeholder.

### CampTile

Represents a camp encountered during exploration. It assigns `tileType = "camp"` and defines a placeholder interaction method.

### GuardTile

Represents a guardpost encountered during exploration. It assigns `tileType = "guardpost"` and is intended to support guard interactions, including bribery and sabotage.

### Constructor Inheritance

Specialized constructors call `TileNode.call(this, x, y)` to initialize their instance properties and register the tile. Their prototypes inherit the shared behavior from `TileNode.prototype`.

```js
var TownTile = function(x, y) {
    TileNode.call(this, x, y);
    this.tileType = "town";
};

TownTile.prototype = Object.create(TileNode.prototype);
CampTile.prototype = Object.create(TileNode.prototype);
GuardTile.prototype = Object.create(TileNode.prototype);

TownTile.prototype.wellCount = function() {
    return this.pipeNetwork ? this.pipeNetwork.root().wellCount : 0;
};
```

No manual `prototype.constructor` assignments are necessary for the current implementation. `Object.create()` establishes method inheritance, and `TileNode.call()` initializes instance data. Tile types are identified through `tileType` rather than the inherited `constructor` property. Town-specific prototype methods must be defined after assigning its prototype. Camp and guard interactions are currently defined directly on their instances.

## Digging and Resource Collection

```js
var tile = TileNode.getTile(2, 3);
tile.dig();
```

`dig()` marks the tile as excavated and attempts to render a `dugTile` sprite. Resource discovery and inventory transfer are currently placeholders. The well-discovery branch adds `"well"` to `buildList` if it is not already present and calls `updatePipeSource()`.

A well can be added manually for testing without invoking the unfinished resource system:

```js
var well = new TileNode(20, 0);
well.buildList.push("well");
well.updatePipeSource();
well.placepipe();
```

If a well is discovered before placing a pipe, it is registered during placement. If discovered after placement, `updatePipeSource()` registers it with the existing network. Repeated registration does not increase the well count for the same tile. Removing a well structure from `buildList` does not currently have a corresponding network-update method.

## Pipe Network

The pipe system is intended to connect wells and towns across multiple tiles. Ordinary pipes form the physical graph, while the logical network provides direct references to notable tiles without repeatedly traversing intermediate pipes.

Two orthogonally adjacent piped tiles are considered connected automatically. Diagonal tiles are not connected. Directional valves, separate ports, pressure, flow capacity, pipe graphics, and resource costs are not currently simulated by this code.

### Physical Graph and Logical Network

- A vertex is a tile with `pipeNetwork !== null`.
- An edge exists between orthogonally adjacent piped tiles.
- A connected component is a group of pipes reachable from one another.
- A notable tile is a piped town or a piped tile with `"well"` in its `buildList`.

`TileNode.PipeNetwork` is attached statically to `TileNode`, but each network instance contains its own state. It is not a single globally shared network. Keeping network objects separate from physical tiles allows their representatives to survive when individual pipes are destroyed.

```js
TileNode.PipeNetwork = function() {
    this.parent = this;
    this.rank = 0;
    this.head = null;
    this.tail = null;
    this.wellCount = 0;
    this.sourceCache = null;
};
```

| Network property | Description |
| --- | --- |
| `parent` | Union-find parent reference. A representative points to itself. |
| `rank` | Used to select a representative when merging two components. |
| `head`, `tail` | First and last nodes in the doubly linked list of notable tiles. |
| `wellCount` | Number of connected well-containing tiles, authoritative on the representative. |
| `sourceCache` | Cached array of notable tile references, or `null` when it needs to be built. |

Each notable-list node has the form `{tile: T, well: boolean, prev: node, next: node}`. The associated tile stores a reference to that node in `pipeSource`, allowing it to be removed without scanning the list.

### Network Methods

| Method | Behavior |
| --- | --- |
| `root()` | Resolves the representative and shortens parent chains using path halving. |
| `merge(other)` | Combines two distinct networks using union by rank and linked-list splicing. |
| `addSource(tile)` | Registers a town or well, avoiding duplicate entries. |
| `removeSource(tile)` | Removes a notable-list node and adjusts the well count. |
| `getSources()` | Returns the cached notable-tile array or constructs it from the linked list. |

The source-list helpers and `getSources()` operate on the current representative. Normal gameplay should call the tile methods rather than manipulate these internal methods directly.

### Pipe Placement

```js
var tile = TileNode.getTile(2, 3);
tile.placepipe();
```

`placepipe()` performs the following operations:

1. Returns immediately if the tile already contains a pipe.
2. Creates a new `TileNode.PipeNetwork` and registers the tile if it is notable.
3. Retrieves all four adjacent tiles using `nextX()`, `prevX()`, `nextY()`, and `prevY()`, generating any missing tiles.
4. Merges the new network with each neighboring piped network.

Checking only four neighboring tiles takes constant time, apart from resolving network representatives. If two neighboring pipes belong to the same network, `merge()` detects the shared representative and returns without merging again.

When two distinct networks merge, one representative becomes the parent of the other. Their notable-tile lists are joined by linking the tail of one list to the head of the other, and their well counts are added. No intermediate pipe needs to be traversed and no destination array needs to be copied during the merge.

Existing pipes may still point to an earlier network object; `root()` follows its parent references to obtain the current network. The `parent` property is therefore logical network membership, not the physical direction of a pipe. Union by rank and path halving give amortized O(α(p)) union-find operations between rebuilds, where p is the number of pipe/network nodes and α is the inverse Ackermann function.

### Retrieving Connected Destinations

```js
var destinations = tile.sourceLinked();

if (destinations !== false) {
    for (var i = 0; i < destinations.length; i++) {
        var destination = destinations[i];
        // Access the actual town or well tile.
    }
}
```

`sourceLinked()` returns `false` for an unpiped tile, an empty array for a network containing no notable tiles, or an array of direct references to all connected notable tiles. It is an ordinary prototype method rather than a stored property.

The representative caches the destination array and invalidates the cache when list membership changes. Accessing a known array index is O(1) after obtaining the array. Building a new array takes O(k), where k is the number of notable tiles. The list is not ordered by distance or direction and does not identify the physical path to a destination.

Treat returned arrays as read-only and retrieve them again after a network modification. An old array reference is not guaranteed to reflect future changes. `TownTile.wellCount()` obtains the current network count without enumerating destinations.

### Pipe Destruction and Repair

```js
tile.breakPipe();
```

Removing a pipe can disconnect a network, but a cyclic network may provide an alternative route. The physical tile graph is used to determine whether connectivity has actually changed. The current implementation uses an iterative multi-source breadth-first search (BFS).

1. Remove the tile from the representative's notable list if necessary and set its `pipeNetwork` to `null`.
2. Initialize a queue with each surviving adjacent piped tile. Each neighbor begins in a separate search group.
3. If there are zero or one surviving neighbors, return immediately. Removing an isolated vertex or endpoint cannot split the remaining network.
4. Otherwise, process the queue in insertion order. Newly encountered piped tiles are appended and marked with the current `searchId` and `searchGroup`.
5. When two search groups encounter one another, merge their group identifiers using the local `parent` array. Decrement `groups` only for distinct groups.
6. If all search groups merge into one, terminate early: the remaining pipes are still connected and no new networks are needed.
7. If the queue is exhausted with multiple groups remaining, assign the visited tiles to newly constructed networks and rebuild each network's notable list and well count.

For example:

```text
Well -- Pipe A -- Pipe B -- Town
```

Breaking `Pipe B` separates the well from the town. If an alternative path exists between the surviving neighbors, the search can terminate without rebuilding the network.

There can be at most four surviving components after removing one tile from the original connected component. The static `TileNode.searchId` counter avoids clearing all visited flags before a search. The BFS queue is processed by index rather than using `shift()`.

`queue.length` is the number of discovered tiles, while `groups` is the number of search groups that have not yet been proven connected. They are equal only at initialization. `findGroup()` resolves the local group representative; it is separate from the persistent network's `root()` method.

Because placement generates all four adjacent tiles, a normal repair search uses already-generated terrain. This assumes tiles have not been removed or overwritten by external code.

### Manual Network Example

The following example assumes the coordinates are unoccupied. It demonstrates both manual generation and network connectivity without relying on the graphical resource system.

```js
var well = new TileNode(100, 100);
var pipe = new TileNode(101, 100);
var town = new TownTile(102, 100);

well.buildList.push("well");
well.placepipe();
pipe.placepipe();
town.placepipe();

console.log(town.wellCount());    // 1
console.log(pipe.sourceLinked()); // References to well and town

pipe.breakPipe();
console.log(town.wellCount());    // 0

pipe.placepipe();
console.log(town.wellCount());    // 1
```

## Runtime and Storage

Let n be the number of generated tiles, p the number of pipes or union-find nodes under consideration, and k the number of notable tiles in a connected component. For repair, p refers to the affected physical component, not the entire map.

| Operation | Complexity |
| --- | --- |
| Coordinate lookup or single tile generation | Expected O(1) |
| Map storage | O(n) |
| Inspect four neighbors | O(1) lookups |
| Join two distinct notable lists | O(1) after resolving representatives |
| Place a pipe / merge adjacent networks | Amortized O(α(p)) between rebuilds |
| Query well count | Amortized O(α(p)) between rebuilds |
| Retrieve a cached destination array | Amortized O(α(p)) between rebuilds |
| Construct an uncached destination array | O(k), plus representative lookup |
| Remove an endpoint pipe | Amortized O(α(p)) between rebuilds |
| Remove a pipe with a surviving alternative path | Proportional to search work, up to O(p), plus representative lookup |
| Rebuild a split network | O(p) |
| BFS auxiliary storage | O(p) worst case |

These bounds assume expected constant-time coordinate lookup and bounded `buildList` lengths; checking for a well uses `indexOf()`, which is linear in the length of that tile's building list otherwise. On the four-neighbor grid, the number of physical edges is at most twice the number of vertices, so BFS's O(V + E) runtime becomes O(p). The local search-group structure has at most four elements. The persistent union-find structure is not a constant-time worst-case data structure, and a sequence containing repeated graph rebuilds can be substantially more expensive than a placement-only sequence.

Network objects and source-list nodes add storage proportional to retained network objects and notable tiles. In the normal current grid this is O(n) overall, excluding rendering, arbitrarily large building lists, and old references retained by external callers. The code does not require separate directional destination lists.

## Scene Integration

The initialization code calls `init()`, constructs `PlayerData` and `GameData`, generates a test region, and initializes the desert, town, camp, arena, and test grid scenes. The active startup scene is currently `testGrid`, which receives `{playerData, gameData}`. Other startup calls are commented out.

The tile constructors and their static map state currently exist inside the `nn.on('load', ...)` callback. Accessing them from separate scene modules requires explicitly exposing or passing the map API. The full map rendering, player movement, scene transitions, and inventory system still need to be connected as appropriate.

## Naming Conventions

Constructors use PascalCase (`TileNode`, `TownTile`, `CampTile`, `GuardTile`, `PipeNetwork`). Methods, properties, and variables should use camelCase (`getTile`, `buildList`, `sourceLinked`, `wellCount`, `breakPipe`). Shared methods belong on prototypes; static operations belong directly to `TileNode` or `TileNode.PipeNetwork` as appropriate.

The supplied static-methods version still uses `placepipe()` and `OnInteract()` rather than `placePipe()` and `onInteract()`. The examples in this README preserve the actual callable names. If they are renamed for consistent camelCase, update definitions, overrides, and callers together. `sourceLinked()` and `wellCount()` are methods in this version; the earlier getter-based variant uses `sourceLinked` and `wellCount` without parentheses.

The map and network core use ES5-compatible constructor functions and prototypes. The enclosing game file uses modern JavaScript imports, arrow functions, and `let`, so the complete file is not pure ES5.

## Implementation Status / TODO

The procedural map lookup, prototype inheritance, network merging, notable-tile lists, well counting, and graph-based pipe repair are implemented in the current static-methods version. Remaining work includes:

- Complete resource generation and inventory integration; prevent repeated excavation rewards and ensure well discovery selects a valid resource index.
- Implement pipe visuals, placement costs, directional connections if needed, and water-flow behavior.
- Handle removal of wells or other notable structures independently of pipe removal.
- Complete town, camp, and guardpost interactions.
- Connect tile rendering, player movement, and scene transitions to the map API.
- Standardize remaining method capitalization across modules.
- Implement map persistence, seeded terrain generation if desired, and safe tile replacement/unloading.
- Test the integrated game and benchmark larger, representative maps.

This README documents `TileNode-static-methods.txt`, with the latest discussed `findGroup` and initial queue-length simplifications being optional equivalent changes. It does not assume those edits, a separate `isPiped` boolean, or prototype-based lazy field initialization have been applied to the source.
