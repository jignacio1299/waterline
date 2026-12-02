import { initSound } from "./sound.js";

export function init() {
  const game = kaplay({
    // button setup

    buttons: {
      moveUp: {
        keyboard: ["up", "w"],
        gamepad: ["dpad-up"],
      },
      moveDown: {
        keyboard: ["down", "s"],
        gamepad: ["dpad-down"],
      },
      moveLeft: {
        keyboard: ["left", "a"],
        gamepad: ["dpad-left"],
      },
      moveRight: {
        keyboard: ["right", "d"],
        gamepad: ["dpad-right"],
      },
      inventory: { keyboard: ["e", "i"], gamepad: ["start"] },
      dig: { keyboard: ["q"], gamepad: ["west"] },
      pipe: { keyboard: ["p"], gamepad: ["east"] },
      water: { keyboard: ["v"], gamepad: ["south"] },
      rest: { keyboard: ["n"], gamepad: ["north"] },
      market: { keyboard: ["m"], gamepad: ["rshoulder"] },
      waterReport: { keyboard: ["r"], gamepad: ["ltrigger"] },
      marketDown: { keyboard: ["down"], gamepad: ["dpad-down"] },
      grid: { keyboard: ["g"], gamepad: ["select"] },
      defend: { keyboard: ["f"], gamepad: ["rtrigger"] }, // enter arena or deploy there
      informant: { keyboard: ["b"], gamepad: ["south"] },
      steal: { keyboard: ["q"], gamepad: ["west"] },
      confirm: { keyboard: ["enter"], gamepad: ["south"] },
      nextLesson: { keyboard: ["c"], gamepad: ["lstick"] },
      back: { keyboard: ["escape"], gamepad: ["east"] },
      previousDefense: { keyboard: ["z"], gamepad: ["lshoulder"] },
      nextDefense: { keyboard: ["x"], gamepad: ["rshoulder"] },
      attack: { keyboard: ["space"], gamepad: ["west"] },
      craftTrap: { keyboard: ["t"], gamepad: ["ltrigger"] },
      muteSound: { keyboard: ["u"], gamepad: ["rstick"] },
    },
    
    // Canvas
    focus: true,
    font: "WaterlineComic",
    width: 1500, height: 1200,
    stretch: true,
    letterbox: true
    
  });

  loadComicFont(game);
  loadSprites();
  initSound(game);
  
}

function loadComicFont(game) {
  const comic = game.loadFont("WaterlineComic", "assets/fonts/comic-neue-latin-400-normal.woff2", { filter: "linear" });
  const systemComic = new FontFace("WaterlineSystemComic", 'local("Comic Sans MS"), local("Comic Sans")');
  // Prefer the user's Comic Sans while retaining the bundled face on other systems.
  game.load(systemComic.load().then(face => {
    document.fonts.add(face);
    comic.onLoad(data => { data.fontface = face; });
  }, () => {}));
}

function loadSprites() {
  // Characters
  loadSprite("player", "assets/sprites/characters/player_running_sprite.png", {
    sliceX: 4,
    sliceY: 1,

    anims: {
      run: {
        from: 0,
        to: 3,
        loop: true
      }
    }
  });
  loadSprite("guard", "assets/sprites/characters/guard.png");
  
  // Items
  loadSprite("rope", "assets/sprites/items/rope.png");
  loadSprite("battery", "assets/sprites/items/battery.png");
  loadSprite("scrap", "assets/sprites/items/scrap.png");
  loadSprite("wires", "assets/sprites/items/wires.png"); // TODO: PLACEHOLDER
  loadSprite("nails", "assets/sprites/items/nails.png"); // TODO: PLACEHOLDER
  loadSprite("plastic", "assets/sprites/items/plastic.png");
  loadSprite("gunpowder", "assets/sprites/items/gunpowder.png")
  
  // Environment
  loadSprite("cactus", "assets/sprites/environment/cactus.png");
  loadSprite("campfire", "assets/sprites/environment/campfire.png");
  loadSprite("tent", "assets/sprites/environment/tent.png");
  loadSprite("town", "assets/sprites/environment/town.png");
  loadSprite("camp", "assets/sprites/environment/camp.png");
  loadSprite("workbench", "assets/sprites/environment/workbench.png")
}


