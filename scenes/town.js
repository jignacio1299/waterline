import { HUD } from "../classes/hud.js";

export function make() {
  scene("town", ({playerData, gameData}) => {
    
    setBackground(rgb(198, 178, 128));
    
    const world = gameData.world;
    var market = null;
    const player = makePlayer(playerData, gameData, () => !market);
    player.z = 10;
    const hud = new HUD(playerData,world);
    hud.add();
    if(world) world.startScene();
    const marketHint = add([text("",{size:24}),pos(20,height()-55),color(WHITE),fixed(),z(1001)]);
    const raidHint = add([text("",{size:20}),pos(20,height()-85),color(WHITE),fixed(),z(1001)]);
    const stall = add([rect(250,70,{radius:8}),pos(width()/2-125,135),color(rgb(87,64,42)),z(4)]);
    const stallSign = add([text("",{size:22}),pos(width()/2,170),anchor("center"),color(WHITE),z(5)]);
    var notice = "", noticeUntil = 0;
    function closeMarket(){if(market){market.destroy();market=null;}}
    function openMarket(){
      if(market){closeMarket();return;}
      if(!world || !world.isNight){notice="The night market opens after dark.";noticeUntil=world?world.elapsed+4:0;return;}
      playerData.hideInventory();
      market = new NightMarket(playerData,world,closeMarket);
    }
    onKeyPress("m",openMarket);
    onKeyPress("escape",closeMarket);
    onButtonPress("inventory",()=>{if(!market) playerData.showInventory();});
    onKeyPress("b",()=>{if(market) market.setMode("buy");});
    onKeyPress("s",()=>{if(market) market.setMode("sell");});
    for(var i=0;i<MARKET_ITEMS.length;i++){
      (function(index){onKeyPress(String(index+1),()=>{if(market) market.trade(index);});})(i);
    }
    onKeyPress("8",()=>{if(market) market.bribe();});
    onUpdate(()=>{
      hud.update();
      if(!world) return;
      raidHint.text=world.getRaidText();
      // stallSign.text= world.isNight ? "Night market [M]":"Market closed";
      stall.color=world.isNight?rgb(92,111,98):rgb(87,64,42);
      if(market && !world.isNight){closeMarket();notice="The night market has closed at dawn.";noticeUntil=world.elapsed+4;}
      if(market) market.refresh();
      marketHint.text=noticeUntil>world.elapsed?notice:world.isNight?"M: Open night market":"Night market opens after dark";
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

function makePlayer(playerData, gameData, canMove) {
  const player = playerData.makePlayer(vec2(0.13));
  // player.scale = vec2(0.13)
  
  const SPEED = 300;
  onButtonDown("moveUp", () => {
    if(!canMove()) return;
    player.move(0, -SPEED);
  });

  onButtonDown("moveDown", () => {
    if(!canMove()) return;
    player.move(0, SPEED);
  });
  onButtonDown("moveLeft", () => {
    if(!canMove()) return;
    player.move(-SPEED, 0);
    player.flipX = true;
  });
  onButtonDown("moveRight", () => {
    if(!canMove()) return;
    player.move(SPEED, 0);
    player.flipX = false;
  });
  
  let wasMoving = false;
  
  onUpdate(() => {
    const moving = canMove() && (
      isButtonDown("moveUp") ||
      isButtonDown("moveDown") ||
      isButtonDown("moveLeft") ||
      isButtonDown("moveRight"));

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
    if(!canMove()) return;
    playerData.hideInventory();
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
    playerData.inv[item]++;
    newItem.destroy();
  })
}



// Town night market: uses the existing money and inventory, no new assets.
var MARKET_ITEMS = [
    ["scrap",8,4],["rope",10,5],["battery",18,9],
    ["wires",12,6],["nails",7,3],["gunpowder",9,4],["water",6,3]
];
var NightMarket = function(playerData,world,close){
    this.playerData=playerData;
    this.world=world;
    this.mode="buy";
    this.objects=[];
    this.rows=[];
    this.message="Select an item to trade.";
    var self=this, x=width()/2-430, y=height()/2-420;
    this.box(0,0,width(),height(),rgb(7,12,22),0.78,2000);
    this.box(x,y,860,840,rgb(38,43,51),1,2001);
    this.label(x+32,y+26,"NIGHT MARKET",42);
    this.label(x+34,y+82,"Town traders | Buy supplies, sell salvage, pay an informant",21);
    this.moneyText=this.label(x+34,y+120,"",25);
    this.button(x+35,y+167,190,49,"B  BUY",()=>self.setMode("buy"));
    this.button(x+239,y+167,190,49,"S  SELL",()=>self.setMode("sell"));
    this.button(x+650,y+167,175,49,"M  CLOSE",close);
    for(var i=0;i<MARKET_ITEMS.length;i++){
        (function(index){
            var Y=y+233+index*56;
            self.box(x+35,Y,790,50,rgb(53,61,71),1,2002);
            self.rows[index]=self.label(x+52,Y+12,"",23);
            self.button(x+650,Y+3,166,44,"Trade  "+(index+1),()=>self.trade(index));
        })(i);
    }
    this.button(x+35,y+636,790,50,"8  Pay informant ($25)  |  -30 suspicion",()=>self.bribe());
    this.status=this.label(x+35,y+706,"",22);
    this.label(x+35,y+765,"1-7 trade   |   B buy   |   S sell   |   8 informant   |   Esc close",20);
    this.refresh();
};
NightMarket.prototype.box=function(x,y,w,h,c,a,layer){
    var O=add([rect(w,h,{radius:8}),pos(x,y),color(c),opacity(a),fixed(),z(layer)]);
    this.objects.push(O);return O;
};
NightMarket.prototype.label=function(x,y,value,size){
    var O=add([text(value,{size:size}),pos(x,y),color(WHITE),fixed(),z(2004)]);
    this.objects.push(O);return O;
};
NightMarket.prototype.button=function(x,y,w,h,value,action){
    var O=add([rect(w,h,{radius:6}),pos(x,y),color(rgb(92,111,98)),area(),fixed(),z(2003)]);
    O.onClick(action);
    this.objects.push(O);
    this.label(x+12,y+10,value,22);
};
NightMarket.prototype.setMode=function(mode){this.mode=mode;this.refresh();};
NightMarket.prototype.refresh=function(){
    this.moneyText.text="$"+this.playerData.money+"   |   "+this.mode.toUpperCase()+"   |   Suspicion "+this.world.suspicion+"/100";
    for(var i=0;i<MARKET_ITEMS.length;i++){
        var I=MARKET_ITEMS[i], price=I[this.mode==="buy"?1:2];
        this.rows[i].text=(i+1)+". "+I[0]+"   $"+price+"   |   Owned: "+(this.playerData.inv[I[0]]||0);
    }
    this.status.text=this.message;
};
NightMarket.prototype.trade=function(index){
    if(!this.world.isNight) return;
    var I=MARKET_ITEMS[index], P=this.playerData;
    if(!I) return;
    if(this.mode==="buy"){
        if(P.money<I[1]) this.message="Not enough money.";
        else{P.money-=I[1];P.inv[I[0]]=(P.inv[I[0]]||0)+1;this.message="Purchased 1 "+I[0]+".";}
    }else{
        if(!P.inv[I[0]]) this.message="Nothing to sell.";
        else{P.inv[I[0]]--;P.money+=I[2];this.message="Sold 1 "+I[0]+".";}
    }
    this.refresh();
};
NightMarket.prototype.bribe=function(){
    if(!this.world.isNight) return;
    this.message=this.world.bribe(this.playerData)?"Informant paid. Suspicion reduced.":"Need $25 and nonzero suspicion.";
    this.refresh();
};
NightMarket.prototype.destroy=function(){
    for(var i=0;i<this.objects.length;i++) destroy(this.objects[i]);
    this.objects=[];
};

