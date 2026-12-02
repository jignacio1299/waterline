import { HUD } from "../classes/hud.js";
import { TurretA, TurretB, TurretC } from "../classes/turrets/turret.js";
import { TrapA, TrapB, TrapC } from "../classes/traps/trap.js"

export function make() {
  scene("camp", ({playerData, gameData}) => {
    
    setBackground(rgb(198, 178, 128));
    
    const player = makePlayer(playerData, gameData);
    const world = gameData.world;
    if(world){
      world.startScene();
      const hud = new HUD(playerData,world);
      hud.add();
      const status = add([text("",{size:20}),pos(20,height()-70),fixed(),color(WHITE),z(1001)]);
      onKeyPress("n",()=>world.advance(world.timeLeft));
      onUpdate(()=>{hud.update();status.text="N: Rest until next phase | "+world.getRaidText();});
    }
  
    
    const sceneName = add([
      pos(0, 0),
      color(BLACK),
      text("Camp", {}),
      
    ]);
    
    const campfire = add([
      pos(width() / 2 + 50, height() / 2 + 200),
      sprite("campfire"),
      anchor("center"),
      body({ isStatic: true }),
      scale(0.1)
    ]);
    
    const tent = add([
      sprite("tent"),
      pos(1100, 450),
      anchor("center"),
      scale(0.60)
    ]);
    
    const exit = add([
      rect(200, 100),
      pos(width() / 2 - 100, 0),

      color(BLACK),
      opacity(0.1),
      
      area(),
      body(),
      "exit"
    ]);
    
    const craftingTable = add([
      rect(400, 500, { radius: 16 }),
      color(rgb(69, 49, 25)),
      area(),
      pos(100, 600)
    ]);
    
    craftingTable.onCollide("player", () => {
      playerData.showInventory();
      showCraftingMenu(playerData);
    });
    craftingTable.onCollideEnd("player", () => {
      playerData.hideInventory();
      hideCraftingMenu();
    });
    
    // TurretA.craft(playerData);
    
    // playerData.showInventory();
    
  }) // END SCENE
}

function showCraftingMenu(playerData) {
  const craftingMenu = add([
    rect(width() / 2 - 150, height() - 400, { radius: 50 }),
    pos(width() / 2 + 50, 200),

    color(rgb(120, 120, 120)),
    outline(4, { color: BLACK }),
    opacity(0.9),
    z(1000000),

    "crafting"
  ]);
  
  craftingMenu.add([
    text("Craft"),
    pos(40, 25)
  ]);
  
  // const turretsLabel = craftingMenu.add([
  //   text("Turrets", { size: 30 }),
  //   pos(50, 90)
  // ]);
  
  // y 175
  
  // Ugly thing that should be in a for loop but I'm too rushed to figure it out
  // for(let i = 0; i < 6; i++) {
  //   // craftingMenu.add(makeTurretContainer(vec2(50, 125 + 100 * i), i))
    
  // }
  // TURRET A
  let turretABox = craftingMenu.add(makeCraftContainer(vec2(50, 125)));
  turretABox.onClick(() => {
    TurretA.craft(playerData);
  })
  
  
}

function makeCraftContainer(newPos) {
  const newContainer = [
    rect(450, 100, { radius: 16 }),
    color(rgb(120, 120, 120)),
    outline(4, { color: BLACK }),
    pos(newPos),
    area(),
  ];
  // Thumbnail
  // Recipe
  
  return newContainer;
}



function hideCraftingMenu() {
  const craftingMenu = get("crafting")[0];
  
  if(craftingMenu && craftingMenu.exists()) {
    destroy(craftingMenu);
  }
  
}


function makePlayer(playerData, gameData) {
  const player = playerData.makePlayer(vec2(0.17));
  
  const SPEED = 500;
  playerData.gameObj.speed = 600;
  onButtonDown("moveUp", () => {
    player.move(0, -SPEED);
  });

  onButtonDown("moveDown", () => {
    player.move(0, SPEED);
  });
  onButtonDown("moveLeft", () => {
    player.move(-SPEED, 0);
    player.flipX = true;
  });
  onButtonDown("moveRight", () => {
    player.move(SPEED, 0);
    player.flipX = false;
  });
  
  let wasMoving = false;

  onUpdate(() => {
    const moving =
      isButtonDown("moveUp") ||
      isButtonDown("moveDown") ||
      isButtonDown("moveLeft") ||
      isButtonDown("moveRight");

    if (moving && !wasMoving) {
      player.play("run");
    }

    if (!moving && wasMoving) {
      player.stop();
      player.frame = 0;
    }

    wasMoving = moving;
  });
  
  
  player.onCollide("exit", () => {
    playerData.spawnPos = vec2(1150, 150);
    go("desert", ({playerData, gameData}))
  });
  
  
}
