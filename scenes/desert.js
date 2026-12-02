import { HUD } from "../classes/hud.js";
export function make() {
  scene("desert", ({playerData, gameData}) => {
    
    setBackground(rgb(198, 178, 128));
    
    const player = makePlayer(playerData, gameData);
    
    const sceneName = add([
      color(BLACK),
      text("Desert", {}),
      "sceneName"
    ]);
    
    // TOWN
    const town1 = add([
      // rect(150, 150, { radius: 16 }),
      sprite("town"),
      scale(0.9),
      pos(160, 300),
      color(rgb(120, 120, 120)),
      area(),
      anchor("center"),
      z(1),
      "town1",
      "building"
    ]);
    
    town1.add([
      pos(0, 0),
      z(0),
      text("Town 1", {
        size: 35,
        align: "center"
      }),
      anchor("center")
    ]);
    
    // ARENA
    const arena = add([
      rect(150, 150, { radius: 16 }),
      pos(460, 700),
      color(rgb(120, 120, 120)),
      area(),
      anchor("center"),
      z(1),
      "arena",
      "building"
    ]);
    arena.add([
      pos(0, 0),
      z(0),
      text("Arena", {
        size: 35,
        align: "center"
      }),
      anchor("center")
    ])
    
    // CAMP
    
    const camp = add([
      // rect(150, 150, { radius: 16 }),
      sprite("camp"),
      scale(0.4),
      pos(1160, 350),
      color(rgb(120, 120, 120)),
      area(),
      anchor("center"),
      "camp",
      "building"
    ]);
    camp.add([
      pos(0, 0),
      z(0),
      text("Camp", {
        size: 35 / parent.scale,
        align: "center"
      }),
      anchor("center")
    ])
    
    let objects = get("building", { recursive: false });
                                    
    for(const object of objects) {
      object.z = object.pos.y + 20 + object.height * 1 || object.scale.y;
      // console.log(object.z);
    }
    
    // let ind = 1;
    // objects[ind].z = objects[ind].pos.y;
    
    // onMousePress((button) => {
    //   if(button === "left") {
    //     console.log(mousePos().x, mousePos().y);
    //     makeCactus(toWorld(mousePos()))
    //   }
    // })
    // onButtonDown("mouseClick", () => {
    //   console.log(mousePos());
    // })
    
    makeCacti();
    
    const newHUD = new HUD(playerData, null);
    newHUD.add();
    
  // playerData.showInventory();
  }); // End Scene
  
  
  
}

function makePlayer(playerData, gameData) {
  const player = playerData.makePlayer(vec2(0.13));
  
  player.scale = vec2(0.13);
  // player.anchor = ("topleft");
  
  const SPEED = 300;
  // CONTROLS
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
  onKeyPress("inventory", () => {
    playerData.showInventory();
  })
  
  onGamepadStick("left", (value, gamepad) => {
    player.move(value.scale(SPEED));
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

  // COLLISIONS
  onCollide("player", "town1", () => {
    playerData.spawnPos = vec2(width() / 2, height() - 200);
    console.log("town?")
    // destroy(player)
    go("town", {playerData, gameData});
  })
  
  player.onCollide("arena", () => {
    playerData.spawnPos = vec2(width() / 2, height() / 2);
    console.log("arena?")
    go("arena", {playerData, gameData});
  });
  
  player.onCollide("camp", () => {
    playerData.spawnPos = vec2(width() / 2, 300);
    console.log("camp?")
    go("camp", {playerData, gameData});
  });
  
  player.onUpdate(() => {
    player.z = player.pos.y - player.height * player.scale.y / 2;
    // console.log(player.z)
  })
  
  return player;
}

function makeCacti() {
  let xArr = [1316, 1267, 1315, 1305, 1248, 1202, 1302, 1255, 1192, 1179,
             1176, 1243, 1262, 1346, 1319, 1272, 837, 908, 863, 913, 986,
             933, 1054, 1127, 1122, 853, 972, 261, 202, 274, 242, 56, 143,
             104, 194, 1059, 1120, 1215, 1171, 745, 671, 764, 588, 625, 691,
             519, 495, 553, 661, 701, 488, 534, 616];
  let yArr = [959, 901, 871, 836, 837, 947, 457, 496, 515, 472, 441, 468,
             444, 522, 546, 598, 870, 805, 791, 903, 870, 869, 777, 714, 670,
             645, 566, 517, 598, 621, 708, 443, 413, 540, 525, 349, 273,
             256, 240, 241, 264, 335, 326, 266, 369, 276, 343, 422, 358, 350, 929, 862, 932]
  
  for(let i = 0; i < xArr.length; i++) {
    makeCactus(vec2(xArr[i], yArr[i]));
  }
}

function makeCactus(newPos) {
  // let x = ;
  // let y = ;
  // console.log(x, y)
  const newCactus = add([
    sprite("cactus"),
    pos(newPos),
    scale(0.15),
    // anchor("center"),
    // area(),
    // body({ isStatic: true }),
    // z(y + height),

    "cactus"
  ]);
  
  newCactus.z = newCactus.pos.y;
  newCactus.flipX = Math.trunc(newCactus.pos.x + newCactus.pos.y) % 2;
  
  // console.log("Cactus", newCactus.z)
}