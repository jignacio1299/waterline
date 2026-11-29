export class Bullet {
  constructor(target, x, y, damageAmt, newColor) {
    if(target === null) { return; }
    this.gameObj = add([
      circle(10, 10),
      color(newColor),
      anchor("center"),
      area(),
      offscreen({ destroy: true }),
      
      pos(x, y),
      
      
      "bullet"
    ]);
    
    this.dir = target.pos.sub(this.gameObj.pos).unit();
    this.speed = 500;
    
    this.damageAmt = damageAmt;
    this.gameObj.onCollide("enemy", (enemy) => {
      // destroy(enemy);
      
      enemy.takeDamage(this.damageAmt)
      destroy(this.gameObj);
    });
    
    this.gameObj.onUpdate(() => {
      this.gameObj.move(this.dir.scale(this.speed));
    })
    
  }
}