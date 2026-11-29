export class Enemy {
  
  // Custom health component
  static health(maxHP = 100) {
    let currHP = maxHP;
    
    return {
      id: "health",
      
      
      hp() { return currHP; },
      maxHP() { return maxHP; },
      
      takeDamage(damageAmt = 1) {
        if(currHP <= 0) { return; }
        
        currHP -= damageAmt;
        
        if(currHP <= 0) { destroy(this); }
      },
    }
  }
  
  
  constructor() {
    this.model = [
      sprite("guard"),
      scale(0.3),
      anchor("center"),
      area(),
      
      Enemy.health(100, 0.5),
      
      "guard",
      "enemy"
    ]
    this.target = null;
    this.gameObj = null;
    this.speed = 50;
    this.health = 100;
  }
  
  add() {
    let offset = 100; // pixels
    let x = rand(offset, width() - offset);
    let y = rand(offset, height() - offset);
    
    this.model.push(pos(x, y));
    this.gameObj = add(this.model);
    
    
    this.gameObj.onUpdate(() => {
      this.moveToPlayer();
    })
  }
  moveToPlayer() {
    if(this.target === null) {
      this.target = getTreeRoot().get("player")[0];
      return;
    }
    
    const dir = this.target.pos.sub(this.gameObj.pos).unit();
    this.gameObj.move(dir.scale(this.speed));
  }
  takeDamage(damageAmt) {
    this.health -= damageAmt;
    
    if(this.health <= 0) { destroy(this.model)}
  }
}