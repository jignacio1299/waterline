import { Bullet } from "./bullet.js";

export class TurretA {
  static craft(playerData) {
    // Check if player has mats
    TurretA.recipe = {
      "scrap": 3,
      "battery": 1,
      "wires": 1
    };
    
    for(const [mat, count] of Object.entries(TurretA.recipe)) {
      if(playerData.inv[mat] < count) {
        console.log("Not enough materials:", mat)
        return;
      }
    }
    
    for(const [mat, count] of Object.entries(TurretA.recipe)) {
      // if(playerData.inv[mat] < count) {
      //   console.log("Not enough materials")
      //   return;
      // }
      playerData.inv[mat] -= count;
    }
    
    playerData.inv["turretA"]++;
    
    // Take mats away from playerData.inv
    
    // Add turret to playerData
  }
  constructor() {
    this.gameObj = null;
    this.model = [
      // sprite("turret"),
      rect(70, 70, { radius: 16 }),
      color(rgb(42, 112, 135)),
      anchor("center"),
      area(),
      "turret"
    ]
    
    this.targets = null;
    this.timeSinceShooting = 2.0;
    this.attackCount = 1;
    this.attackCD = 1.0;
    this.durability = 10;
    this.damageAmt = 50;
    this.bulletColor = rgb(21, 50, 71);
    
     // TODO: IMP
    
    this.x = null;
    this.y = null;
  }
  
  place(x, y) {
    this.x = x;
    this.y = y;
    this.model.push(pos(x, y));
    this.gameObj = add(this.model);
    this.gameObj.onUpdate(() => {
      this.aim();
    })
  }
  
  aim() {
    this.findClosestTarget(this.attackCount);
    // TODO: Rotate model towards target
    this.shoot();
  }
  
  shoot() {
    this.timeSinceShooting -= dt();
    
    if(this.timeSinceShooting <= 0) {
      // Create new bullet
      
      for(let target of this.targets) {
        const newBullet = new Bullet(target, this.x, this.y, this.damageAmt, this.bulletColor);
      }
      
      
      this.timeSinceShooting = this.attackCD;
      this.durability -= this.targets.length;
      
      if(this.durability <= 0) { destroy(this.gameObj); }
    }
  }
  
  findClosestTarget(count) {
    let enemies = [...getTreeRoot().get("enemy")]; // Spread operator?!
    
    enemies.sort((enemy1, enemy2) => {
      let enemy1Pos = this.gameObj.pos.sdist(enemy1.pos);
      let enemy2Pos = this.gameObj.pos.sdist(enemy2.pos);
      
      return enemy1Pos - enemy2Pos;
    });
    
    this.targets = enemies.slice(0, count);
  }
  
}

export class TurretB extends TurretA {
  static craft(playerData) {
    
    TurretB.recipe = {
      "scrap": 6,
      "battery": 2,
      "wires": 3
    };
    
    // Check if player has mats
    for(const [mat, count] of Object.entries(TurretB.recipe)) {
      if(playerData.inv[mat] < count) {
        console.log("Not enough materials:", mat)
        return;
      }
    }
    
    // Take mats away from playerData.inv
    for(const [mat, count] of Object.entries(TurretB.recipe)) {
      playerData.inv[mat] -= count;
    }
    
    // Add turret to playerData
    playerData.inv["turretB"]++;
  }
  constructor() {
    super();
    this.model = [
      rect(70, 70, { radius: 16 }),
      color(rgb(42, 135, 42)),
      anchor("center"),
      area(),
      "turret"
    ]
    this.durability = 20;
    this.timeSinceShooting = 2.0;
    this.attackCD = 3.0;
    this.attackCount = 4;
    this.damageAmt = 40;
    this.bulletColor = rgb(21, 71, 36);
  }
}

export class TurretC extends TurretA {
  static craft(playerData) {
    
    TurretC.recipe = {
      "scrap": 3,
      "battery": 1,
      "wires": 1,
      "nails": 5
    };
    
    // Check if player has mats
    for(const [mat, count] of Object.entries(TurretC.recipe)) {
      if(playerData.inv[mat] < count) {
        console.log("Not enough materials:", mat)
        return;
      }
    }
    // Take mats away from playerData.inv
    for(const [mat, count] of Object.entries(TurretC.recipe)) {
      playerData.inv[mat] -= count;
    }
    
    // Add turret to playerData
    playerData.inv["turretC"]++;
  }
  
  constructor() {
    super();
    this.model = [
      rect(70, 70, { radius: 16 }),
      color(rgb(135, 42, 42)),
      anchor("center"),
      area(),
      "turret"
    ]
    this.durability = 50;
    this.timeSinceShooting = 2.0;
    this.attackCD = 0.5;
    this.attackCount = 1;
    this.damageAmt = 25;
    this.bulletColor = rgb(71, 28, 21);
  }
}