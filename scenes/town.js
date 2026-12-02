export function make() {
  scene("town", ({playerData, gameData}) => {
    setBackground(rgb(198, 178, 128));
    
    const player = makePlayer(playerData, gameData);
    
    const sceneName = add([
      pos(10, 10),
      color(WHITE),
      text("Town", {}),
      z(10000)
    ])
    
    makeBuilding(450, 900);
    makeBuilding(850, 900, 250, 200);
    makeBuilding(100, 500, 200, 400);
    makeBuilding(500, 400, 250, 300);
    makeBuilding(1000, 300, 300, 400);
    
    for(let i = 0; i < 15; i++) {
      makeItem(playerData);
    }
    
    
    const bottomWall1 = add([
      rect(width() / 2 - 100, 100, { radius: 16 }),
      color(rgb(53, 20, 18)),
      pos(0, height() - 100),
      z(3),
      
      area(),
      body({ isStatic: true })
    ]);
    
    const bottomWall2 = add([
      rect(width() / 2 - 100, 100, { radius: 16 }),
      color(rgb(53, 20, 18)),
      pos(850, height() - 100),
      z(3),
      
      area(),
      body({ isStatic: true })
    ]);
    
    const leftWall = add([
      rect(100, height(), { radius: 16 }),
      color(rgb(53, 20, 18)),
      pos(0, 0),
      z(3),
      
      area(),
      body({ isStatic: true })
    ]);
    
    const rightWall = add([
      rect(100, height(), { radius: 16}),
      color(rgb(53, 20, 18)),
      pos(width() - 100, 0),
      z(3),
      
      area(),
      body({ isStatic: true })
    ]);
    
    const topWall = add([
      rect(width(), 100, { radius: 16}),
      color(rgb(53, 20, 18)),
      pos(0, 0),
      z(3),
      
      area(),
      body({ isStatic: true })
    ]);
    
    const exit = add([
      rect(200, 100),
      pos(width() / 2 - 100, height() - 100),

      color(BLACK),
      opacity(0),
      
      area(),
      body(),
      "exit"
    ]);
    
    const guard1 = add([
      sprite("guard", { flipX: true }),
      scale(0.2),
      pos(1150, 700),
    ]);
    
    const guard2 = add([
      sprite("guard"),
      scale(0.2),
      pos(300, 300)
    ])
    
    // console.log(playerData.inv);
  })
}

function makePlayer(playerData, gameData) {
  const player = playerData.makePlayer(vec2(0.13));
  // player.scale = vec2(0.13)
  
  const SPEED = 300;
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
    playerData.spawnPos = vec2(160, 450);
    go("desert", ({playerData, gameData}))
  });
  
  return player;
}


function makeBuilding(x, y, width = 200, height = 200, buildingColor = rgb(120, 120, 120)) {
  add([
    rect(width, height, { radius: 16 }),
    area(),
    body({ isStatic: true }),
    z(3),
    
    color(buildingColor),
    
    pos(x, y),
    
  ])
}

function makeItem(playerData) {
  const itemsArr = ["rope", "battery", "scrap", "wires", "nails", "gunpowder"];
  const scalesArr = [0.2, 0.1, 0.1, 0.2, 0.2, 0.07];
  
  let ind = randi(0, itemsArr.length);
  let item = itemsArr[ind];
  let itemScale = scalesArr[ind];
  // let item = "battery"
  // console.log(item)
  // let item = itemsArray[0]
  
  let x = rand(100, width() - 200);
  let y = rand(100, height() - 200);
  
  const newItem = add([
    sprite(item),
    scale(itemScale),
    pos(x, y),
    area(),
    z(1),
    "item"
  ]);
  
  newItem.onCollide("player", () => {
    playerData.inv[item]++;
    newItem.destroy();
  })
}

