import { HUD, plainText } from "../classes/hud.js";
import { playCue, startSceneAudio } from "../scripts/sound.js";

export function make() {
  scene("town", ({ playerData, gameData }) => {
    
    for (i = 0; i < 15; i++){
      makeItem(playerData, gameData);
    }
    setBackground(rgb(198, 178, 128));

    const world = gameData;
    const townTile = gameData.activeLocation;
    var market = null;
    var waterReport = null;
    const player = makePlayer(playerData, gameData, () => !market);
    player.z = 10;
    const hud = new HUD(playerData, world);
    hud.add();
    if (world)
      world.startScene();
    startSceneAudio(player,world);
    add([rect(width(), 130), pos(0, height() - 130), color(rgb(35, 35, 35)), opacity(0.85), fixed(), z(1000)]);
    const marketHint = add([text("", { size: 24 }), pos(20, height() - 55), color(WHITE), fixed(), z(1001)]);
    const waterHint = add([text("", { size: 20 }), pos(20, height() - 115), color(WHITE), fixed(), z(1001)]);
    const raidHint = add([text("", { size: 20 }), pos(20, height() - 85), color(WHITE), fixed(), z(1001)]);
    const stall = add([rect(250, 70, { radius: 8 }), pos(width() / 2 - 125, 135), color(rgb(87, 64, 42)), z(4)]);
    const stallSign = add([text("", { size: 22 }), pos(width() / 2, 170), anchor("center"), color(WHITE), z(5)]);
    var notice = "", noticeUntil = 0;
    function closeMarket() {
      if (market) {
        market.destroy();
        market = null;
      }
    }
    function closeWaterReport() {
      if (!waterReport) return;
      waterReport.destroy();
      waterReport = null;
    }
    function toggleWaterReport() {
      if (waterReport) { closeWaterReport(); return; }
      if (!townTile || townTile.tileType !== "town") return;
      closeMarket();
      playerData.hideInventory();
      waterReport = makeWaterReport(townTile, world, playerData, deliverWater, closeWaterReport);
    }
    function openMarket() {
      if (market) {
        closeMarket();
        return;
      }
      if (!world || !world.isNight) {
        notice = "The night market opens after dark.";
        noticeUntil = world ? world.elapsed + 4 : 0;
        return;
      }
      playerData.hideInventory();
      closeWaterReport();
      market = new NightMarket(playerData, world, townTile, closeMarket);
    }
    function deliverWater() {
      if (market)
        return;
      var liters = world.deliverWater(townTile, playerData);
      if (liters) playCue("water");
      notice = liters ? "Delivered " + liters + " L to town." : "No carried water, or town reservoir is full.";
      noticeUntil = world.elapsed + 4;
    }
    toggleWaterReport();
    onButtonPress("waterReport", toggleWaterReport);
    onButtonPress("market", openMarket);
    onButtonPress("water", deliverWater);
    onButtonPress("pipe", () => {
      // East is also the controller's close button. Never spend scrap while trading.
      if (market) { closeMarket(); return; }
      if (!townTile || townTile.tileType !== "town") return;
      if (townTile.pipeNetwork)
        notice = "Town pipe already installed.";
      else if (playerData.inv.scrap < 1)
        notice = "Need 1 scrap for the town pipe.";
      else {
        if (townTile.placepipe()) {
          playerData.inv.scrap--;
          playCue("place");
        }
        notice = "Town pipe installed.";
      }
      noticeUntil = world.elapsed + 4;
    });
    onButtonPress("defend", () => {
      if (market) return;
      if (!world.canDefend(townTile)) {
        notice = townTile && townTile.pipeNetwork ? "Defense opens at suspicion " + world.raidThreshold + " or during a raid." : "Install the town pipe first.";
        noticeUntil = world.elapsed + 4;
        return;
      }
      world.defenseTarget = townTile;
      world.arenaReturn = "town";
      playerData.hideInventory();
      go("arena", { playerData, gameData, returnPosition: vec2(player.pos.x, player.pos.y) });
    });
    onKeyPress("escape", () => {
      if (market) closeMarket();
      else closeWaterReport();
    });
    onButtonPress("inventory", () => {
      if (market) return;
      closeWaterReport();
      playerData.showInventory();
    });
    onKeyPress("b", () => {
      if (market)
        market.setMode("buy");
    });
    onKeyPress("s", () => {
      if (market)
        market.setMode("sell");
    });
    for (var i = 0; i < MARKET_ITEMS.length; i++) {
      (function(index) {
        onKeyPress(String(index + 1), () => {
          if (market)
            market.trade(index);
        });
      })(i);
    }
    onButtonPress("moveUp", () => {
      if (market)
        market.select(-1);
    });
    onButtonPress("marketDown", () => {
      if (market)
        market.select(1);
    });
    onButtonPress("confirm", () => {
      if (market)
        market.trade(market.selected);
    });
    onButtonPress("previousDefense", () => {
      if (market)
        market.setMode(market.mode === "buy" ? "sell" : "buy");
    });
    onUpdate(() => {
      hud.update();
      if (!world)
        return;
      waterHint.text = waterReport ? "" : plainText(world.getWaterText(townTile));
      raidHint.text = plainText(world.getRaidText());
      stallSign.text = plainText(world.isNight ? "Night market [M] / RB" : "Market closed");
      stall.color = world.isNight ? rgb(92, 111, 98) : rgb(87, 64, 42);
      if (market && !world.isNight) {
        closeMarket();
        notice = "The night market has closed at dawn.";
        noticeUntil = world.elapsed + 4;
      }
      if (market)
        market.refresh();
      marketHint.text = plainText(noticeUntil > world.elapsed
        ? notice
        : world.isNight
          ? "R / LT Water report | M Market | V Deliver water | P Town pipe | F Defend"
          : "R / LT Water report | V Deliver water | P Town pipe | F Defend | Market opens at night");
    });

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

    // Supplies are traded here; theft is restricted to guard towers.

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
      rect(100, height(), { radius: 16 }),
      color(rgb(53, 20, 18)),
      pos(width() - 100, 0),
      z(3),

      area(),
      body({ isStatic: true })
    ]);

    const topWall = add([
      rect(width(), 100, { radius: 16 }),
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

function makeWaterReport(town, world, playerData, deliverWater, close) {
  const panel = add([
    rect(580, 378, { radius: 10 }), pos(18, 165), color(rgb(34, 43, 48)),
    outline(2, { color: rgb(87, 113, 122) }), fixed(), z(1900), "townWaterReport"
  ]);
  function label(value, x, y, size) {
    return panel.add([text(plainText(value), { size, lineSpacing: 9 }), pos(x, y), color(WHITE)]);
  }
  const title = (town.locationName || "Town") + " water report";
  panel.add([text(plainText(title), { size: 29, width: 432 }), pos(20, 20), color(WHITE)]);
  const stock = label("", 20, 79, 24);
  panel.add([rect(540, 14, { radius: 5 }), pos(20, 117), color(rgb(57, 67, 74))]);
  const fill = panel.add([rect(540, 14, { radius: 5 }), pos(20, 117), color(rgb(72, 160, 187))]);
  const details = label("", 20, 157, 22);

  const closeButton = panel.add([
    rect(84, 38, { radius: 6 }), pos(476, 16), color(rgb(70, 82, 88)), area()
  ]);
  closeButton.add([text("Close", { size: 20 }), pos(42, 19), anchor("center"), color(WHITE)]);
  closeButton.onClick(close);

  const deliverButton = panel.add([
    rect(232, 46, { radius: 6 }), pos(20, 310), color(rgb(63, 100, 93)), area(), "deliverTownWater"
  ]);
  const deliverLabel = deliverButton.add([text("Deliver water", { size: 21 }), pos(116, 23), anchor("center"), color(WHITE)]);
  deliverButton.onClick(deliverWater);

  function refresh() {
    // A town that got no water this tick may still have a reading from an earlier one.
    const inflow = town.lastPipeTick === world.waterTick ? town.lastPipeInflow : 0;
    const status = town.waterCrisis ? "Shortage" : !town.waterStock ? "Dry" : town.wellCount ? "Connected" : "Reserve only";
    const stockText = "Reservoir: " + town.waterStock + "/" + town.waterCapacity + " L | " + status;
    const detailText = "Piped in last " + world.waterInterval + "s: " + inflow + " L\n" +
      "Total piped: " + town.pipedWater + " L | Wells: " + town.wellCount + "\n" +
      "Daily demand: " + world.townDemand + " L | Unmet: " + town.waterUnmet + " L\n" +
      "Carried: " + playerData.inv.water + " L | Reserve deliveries: " + town.waterLocalSupply + " L";
    if (stock.text !== stockText) stock.text = stockText;
    if (details.text !== detailText) details.text = detailText;
    fill.width = Math.max(0.01, 540 * town.waterStock / town.waterCapacity);
    fill.opacity = town.waterStock > 0 ? 1 : 0;
    const available = Math.min(3, playerData.inv.water, town.waterNeed());
    const buttonText = available > 0 ? "Deliver " + available + " L" : "Deliver water";
    if (deliverLabel.text !== buttonText) deliverLabel.text = buttonText;
    deliverButton.opacity = available > 0 ? 1 : 0.55;
  }
  refresh();
  panel.onUpdate(refresh);
  return panel;
}

function makePlayer(playerData, gameData, canMove) {
  const player = playerData.makePlayer(vec2(0.13));
  // player.scale = vec2(0.13)

  const SPEED = 300;
  onButtonDown("moveUp", () => {
    if (!canMove())
      return;
    player.move(0, -SPEED);
  });

  onButtonDown("moveDown", () => {
    if (!canMove())
      return;
    player.move(0, SPEED);
  });
  onButtonDown("moveLeft", () => {
    if (!canMove())
      return;
    player.move(-SPEED, 0);
    player.flipX = true;
  });
  onButtonDown("moveRight", () => {
    if (!canMove())
      return;
    player.move(SPEED, 0);
    player.flipX = false;
  });

  onGamepadStick("left", value => {
    if (canMove() && value.len() > 0.15) {
      player.move(value.scale(SPEED));
      if (Math.abs(value.x) > 0.15)
        player.flipX = value.x < 0;
    }
  });
  let wasMoving = false, oldX = player.pos.x, oldY = player.pos.y;

  onUpdate(() => {
    const moving = canMove() && (player.pos.x !== oldX || player.pos.y !== oldY);
    oldX = player.pos.x;
    oldY = player.pos.y;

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
    if (!canMove())
      return;
    playerData.hideInventory();
    playerData.spawnPos = vec2(160, 450);
    go("desert", ({ playerData, gameData }))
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

// Legacy pickup helper, retained for scripted town events (not spawned automatically).
function makeItem(playerData, gameData) {
  const itemsArr = ["rope", "battery", "scrap"];
  const scalesArr = [0.2, 0.1, 0.1];
  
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
    let susNumber = Math.random();
    if (susNumber >= 0.8) {
      gameData.suspicion+=2;
    }
    playerData.inv[item]++;
    newItem.destroy();
  })
}



// Town night market: uses the existing money and inventory, no new assets.
var MARKET_ITEMS = [
  ["scrap", 8, 4],
  ["rope", 10, 5],
  ["battery", 18, 9],
  ["wires", 12, 6],
  ["nails", 7, 3],
  ["gunpowder", 9, 4],
  ["water", 6, 3]
];
var NightMarket = function(playerData, world, townTile, close) {
  this.playerData = playerData;
  this.world = world;
  this.townTile = townTile;
  this.mode = "buy";
  this.selected = 0;
  this.objects = [];
  this.rows = [];
  this.message = "Select an item to trade.";
  var self = this, x = width() / 2 - 430, y = height() / 2 - 420;
  this.box(0, 0, width(), height(), rgb(7, 12, 22), 0.78, 2000);
  this.box(x, y, 860, 840, rgb(38, 43, 51), 1, 2001);
  this.label(x + 32, y + 26, "NIGHT MARKET", 42);
  this.label(x + 34, y + 82, "Town traders | Buy supplies and sell salvage", 21);
  this.moneyText = this.label(x + 34, y + 120, "", 25);
  this.button(x + 35, y + 167, 190, 49, "B  BUY", () => self.setMode("buy"));
  this.button(x + 239, y + 167, 190, 49, "S  SELL", () => self.setMode("sell"));
  this.button(x + 650, y + 167, 175, 49, "M  CLOSE", close);
  for (var i = 0; i < MARKET_ITEMS.length; i++) {
    (function(index) {
      var Y = y + 233 + index * 56;
      self.box(x + 35, Y, 790, 50, rgb(53, 61, 71), 1, 2002);
      self.rows[index] = self.label(x + 52, Y + 12, "", 23);
      self.button(x + 650, Y + 3, 166, 44, "Trade  " + (index + 1), () => self.trade(index));
    })(i);
  }
  this.label(x + 35, y + 636, "D-pad selects a row | B trades | LB toggles buy/sell", 20);
  this.status = this.label(x + 35, y + 706, "", 22);
  this.label(x + 35, y + 765, "1-7 trade | B buy | S sell | M / RB / Esc close", 20);
  this.refresh();
};

NightMarket.prototype.box = function(x, y, w, h, c, a, layer) {
  var O = add([rect(w, h, { radius: 8 }), pos(x, y), color(c), opacity(a), fixed(), z(layer)]);
  this.objects.push(O);
  return O;
};

NightMarket.prototype.label = function(x, y, value, size) {
  var O = add([text(plainText(value), { size: size }), pos(x, y), color(WHITE), fixed(), z(2004)]);
  this.objects.push(O);
  return O;
};

NightMarket.prototype.button = function(x, y, w, h, value, action) {
  var O = add([rect(w, h, { radius: 6 }), pos(x, y), color(rgb(92, 111, 98)), area(), fixed(), z(2003)]);
  O.onClick(action);
  this.objects.push(O);
  this.label(x + 12, y + 10, value, 22);
};

NightMarket.prototype.select = function(d) {
  this.selected = (this.selected + d + MARKET_ITEMS.length) % MARKET_ITEMS.length;
  this.refresh();
};

NightMarket.prototype.setMode = function(mode) {
  this.mode = mode;
  this.refresh();
};

NightMarket.prototype.refresh = function() {
  this.moneyText.text = "$" + this.playerData.money + "   |   " + this.mode.toUpperCase() + "   |   Suspicion " + this.world.suspicion + "/" + this.world.suspicionLimit;
  for (var i = 0; i < MARKET_ITEMS.length; i++) {
    var I = MARKET_ITEMS[i], price = I[this.mode === "buy" ? 1 : 2];
    this.rows[i].text = plainText((i === this.selected ? "> " : "  ") + (i + 1) + ". " + I[0] + "   $" + price + "   |   Owned: " + (this.playerData.inv[I[0]] || 0) +
      (I[0] === "water" && this.townTile ? " | Town: " + this.townTile.waterStock + " L" : ""));
  }
  this.status.text = plainText(this.message);
};

NightMarket.prototype.trade = function(index) {
  if (!this.world.isNight)
    return;
  var I = MARKET_ITEMS[index], P = this.playerData;
  if (!I)
    return;
  if (I[0] === "water") {
    this.message = this.world.tradeWater(this.townTile, P, this.mode === "buy", I[this.mode === "buy" ? 1 : 2]);
    this.refresh();
    return;
  }
  if (this.mode === "buy") {
    if (P.money < I[1])
      this.message = "Not enough money.";
    else {
      P.money -= I[1];
      P.inv[I[0]] = (P.inv[I[0]] || 0) + 1;
      this.message = "Purchased 1 " + I[0] + ".";
    }
  } else {
    if (!P.inv[I[0]])
      this.message = "Nothing to sell.";
    else {
      P.inv[I[0]]--;
      P.money += I[2];
      this.message = "Sold 1 " + I[0] + ".";
    }
  }
  this.refresh();
};

NightMarket.prototype.destroy = function() {
  for (var i = 0; i < this.objects.length; i++)
    destroy(this.objects[i]);
  this.objects = [];
};
