export class TrapA {
  
   static craft(playerData) {
    
    TrapA.recipe = {
      "scrap": 3,
      "gunpowder": 3,
      "wires": 1
    };
    
    // Check if player has mats
    for(const [mat, count] of Object.entries(TrapA.recipe)) {
      if(playerData.inv[mat] < count) {
        console.log("Not enough materials:", mat)
        return;
      }
    }
    // Take mats away from playerData.inv
    for(const [mat, count] of Object.entries(TrapA.recipe)) {
      playerData.inv[mat] -= count;
    }
    
    // Add turret to playerData
    playerData.inv["trapA"]++;
  }
  
  constructor(damageAmt = 100, explosionRadius = 120) {
    this.gameObj = null;

    this.damageAmt = 100;
    this.explosionRadius = 120;
    this.lifespan = 0.1;
    this.explosionColor = rgb(255, 140, 0);
  }

  add(x, y) {
    this.gameObj = add([
      circle(15),
      pos(x, y),
      anchor("center"),
      color(rgb(100, 100, 100)),
      area(),
      z(5),
      "trap"
    ]);

    this.gameObj.onCollide("enemy", () => {
      const explosionPos = vec2(this.gameObj.pos);

      destroy(this.gameObj);

      const explosion = new Explosion(
        explosionPos,
        this.damageAmt,
        this.explosionRadius,
        this.lifespan,
        this.explosionColor
      );

      explosion.add();
    });

    return this.gameObj;
  }
}

export class TrapB extends TrapA {
  
  static craft(playerData) {
    
    TrapB.recipe = {
      "scrap": 2,
      "gunpowder": 4,
      "wires": 1,
      "battery": 1
    };
    
    // Check if player has mats
    for(const [mat, count] of Object.entries(TrapB.recipe)) {
      if(playerData.inv[mat] < count) {
        console.log("Not enough materials:", mat)
        return;
      }
    }
    // Take mats away from playerData.inv
    for(const [mat, count] of Object.entries(TrapB.recipe)) {
      playerData.inv[mat] -= count;
    }
    
    // Add turret to playerData
    playerData.inv["trapB"]++;
  }
  
  constructor() {
    super();
    this.damageAmt = 5;
    this.explosionRadius = 360;
    this.lifespan = 5.0;
    this.explosionColor = rgb(130, 37, 23);
  }
}

export class TrapC extends TrapA {
  
}

export class Explosion {
  constructor(explosionPos, damageAmt, explosionRadius, lifespan, explosionColor) {
    this.pos = explosionPos;
    this.gameObj = null;

    this.damageAmt = damageAmt;
    this.explosionRadius = explosionRadius;

    this.lifespan = lifespan;
    this.damageTick = 0;
    this.explosionColor = explosionColor;
    
    
  }

  add() {
    this.gameObj = add([
      circle(this.explosionRadius),
      pos(this.pos),
      anchor("center"),
      color(this.explosionColor),
      opacity(0.4),
      area(),
      z(20),
      "explosion"
    ]);
    
    // Explosion lifespan
    this.gameObj.onUpdate(() => {
      this.lifespan -= dt();

      if (this.lifespan <= 0) {
        destroy(this.gameObj);
        return;
      }
      
      let hitbox = this.gameObj.get("hitbox")[0];
      if(hitbox) {
        destroy(hitbox)
      }
      
      // Recreate the hitbox every 0.2 seconds
      this.damageTick -= dt();
      if(this.damageTick <= 0) {
        this.damageTick = 0.2;
        
        const hitbox = this.gameObj.add([
          circle(this.explosionRadius),
          pos(0, 0),
          anchor("center"),
          color(rgb(255, 255, 0)),
          opacity(0),
          area(),
          z(20),
          "hitbox"
        ]);
        
        hitbox.onCollide("enemy", (enemy) => {
          enemy.takeDamage(this.damageAmt);
        })
        
      }
    });

    return this.gameObj;
  }
}