import * as desert from "../scenes/desert.js";
import * as town from "../scenes/town.js";
import * as camp from "../scenes/camp.js";
import * as arena from "../scenes/arena.js";
import * as testGrid from "../scenes/testgrid.js";
import * as gameOver from "../scenes/game-over.js";
import * as mainMenu from "../scenes/main-menu.js";
import { PlayerData } from "../classes/player-data.js";
import { GameData } from "../classes/game-data.js";
import { TileNode, TownTile, CampTile } from "../classes/tilenode.js";
import { init } from "./init.js";
import { lessons } from "./tutorial.js";



window.addEventListener("load", function(){
    init();
    desert.make({TileNode:TileNode, TownTile:TownTile, CampTile:CampTile});
    town.make();
    camp.make();
    arena.make();
    testGrid.make();
    gameOver.make(startRun);
    mainMenu.make(startRun);
    onLoad(() => go("mainMenu"));
});

function startRun(){
    var playerData = new PlayerData();
    // A pipe pair and one Turret A are enough to try the tutorial's building lessons.
    Object.assign(playerData.inv,{scrap:5,battery:1,wires:1});
    var gameData = new GameData(() => {
        // Let the current input/update finish before scheduling the final scene.
        queueMicrotask(() => go("gameOver", {gameData}));
    }, lessons.length, playerData);
    TileNode.resetMap();
    // The desert seeds its authored towns and camp before looking up terrain.
    TileNode.world = gameData;
    go("desert", {playerData:playerData, gameData:gameData});
}
