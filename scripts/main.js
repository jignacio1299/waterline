import * as desert from "../scenes/desert.js";
import * as town from "../scenes/town.js";
import * as camp from "../scenes/camp.js";
import * as arena from "../scenes/arena.js";
import * as testGrid from "../scenes/testgrid.js";
import { PlayerData } from "../classes/player-data.js";
import { GameData } from "../classes/game-data.js";
import { init } from "./init.js";


nn.on('load', () => {
  
  init();
  let playerData = new PlayerData();
  let gameData = new GameData();

  
  // makeGrid(); // Debug grid with coordinates
  //Tmap holds the tile array, gives the map sprite, etc.
  //It may be easier to have tiles be independednt nodes in a linked list so that positioning is easy and player focused, plus generating new tiles are easy
var TileNode = function(x,y){
    this.x = x;
    this.y = y;
    this.dug = false;
    this.buildList = [];
    this.sourceLinked = false;
    this.tileType = "default";
//gpt credit where it is due, objects can be accessed like dictionaries
    TileNode.tileArr[x+","+y] = this;
};

TileNode.tileArr = {};
TileNode.baseTile = new TileNode(0,0);
TileNode.prototype.nextX = function(){ //generates on demand if tile does not exist, else O(1) array lookup
    return TileNode.getTile(this.x+1,this.y);
};

TileNode.prototype.prevX = function(){
    return TileNode.getTile(this.x-1,this.y);
};

TileNode.prototype.nextY = function(){
    return TileNode.getTile(this.x,this.y+1);
};

TileNode.prototype.prevY = function(){
    return TileNode.getTile(this.x,this.y-1);
};
TileNode.getTile = function(x,y){
  //if null, generate
    return TileNode.tileArr[x+","+y] ??
           TileNode.generateTile(x,y);
};

TileNode.generateTile = function(x,y){
    var r = Math.random();

    return r < 0.70 ? new TileNode(x,y) :
          r < 0.90 ? new TownTile(x,y) :
          r < 0.95 ? new CampTile(x,y) :
          new GuardTile(x,y);
};
//instance methods--attached to the prototype

//ok now, handling digging, when a tile is dug, it will be marked as dug, and it will randomly generate what reasoruces the player gets(and the player may or may not strike water as a buildobj so)
TileNode.prototype.dig=function(){
this.dug=true;
///idk what to add here
this.sprite=add([
  sprite("dugTile"),
  pos(this.x, this.y),
])
//pull the reasource pool, see what we dig up, use a shadow call/placeholder but someone fill this in
resourcevalue=random(0,7); //placeholder for now, but this will be a random value from the resource pool, which will be a list of resources that can be dug up, and the player will get a random amount of that resource, and the resource will be added to the player's inventory
resource[resourcevalue]; //add the resource to the player's inventory, but this will be a random value from the resource pool, which will be a list of resources that can be dug up, and the player will get a random amount of that resource, and the resource will be added to the player's inventory
//if the reasource happens to be a well, then it can be pushed in buildList with code "well"

if(resourcevalue===6){
  this.buildList.push("well"); // Update the list of constructions on the tile; player-made objects
}
}
TileNode.prototype.OnInteract=function(){
  //do nothing for now, but this will be a function that is called when the player interacts with the tile, and it will be overridden by the different tile types, like desert, town, camp, arena, etc.
}

TileNode.prototype.placepipe=function(){

 //place a pipe on the tile, and mark it as piped, and also mark the next tile in the x direction as piped, and also mark the next tile in the y direction as piped, and also mark the previous tile in the x direction as piped, and also mark the previous tile in the y direction as piped, so that the player can easily connect pipes to other tiles

//sourceLinked otherwise is a pointer to the nearest tile that it paths to, (as a town or a well only when liked to either otherwise we would be going into depth hell, but it is a pointer)
//look for adjacent tiles that are piped, and if there is one, then link to it, otherwise, link to the nearest tile that is piped, and if there is none, then link to the base tile, and if those pipes link to a town or well, create a list of hits where they join to which is what sourceLinked becomes
//this.sourceLinked will be a pointer to the nearest tile that it paths to, (as a town or a well only when liked to either otherwise we would be going into depth hell, but it is a pointer, or if there is more then one town it can link to, a list of pointers)
//search for adjacent tiles that are piped, and if there is one, then link to it, otherwise, link to the nearest tile that is piped, and if there is none, then link to the base tile, and if those pipes link to a town or well, create a list of hits where they join to which is what sourceLinked becomes
var sourceList=[];
if(this.nextX().sourceLinked!=false){
   sourceList.push(this.nextX().sourceLinked);
}
 if(this.nextY().sourceLinked!=false){
  sourceList.push(this.nextY().sourceLinked);
}
 if(this.prevX().sourceLinked!=false){
  sourceList.push(this.prevX().sourceLinked);
}
 if(this.prevY().sourceLinked!=false){
  sourceList.push(this.prevY().sourceLinked);
}
 if(sourceList.length===0){
  this.sourceLinked=this;
 }
 for(let i=0; i<sourceList.length; i++){
  if(sourceList[i].tileType==="town" || sourceList[i].tileType==="well"){
    //cuts out in between pipes and maps directly to desination...NOte if a pipe is sabatoged, we may need to alter this code 
    this.sourceLinked+=[sourceList[i]];
  }
}
this.sourceLinked=sourceList;
   //placeholder, replace with actual logic

//handle the case where there are multiple adjacent tiles that are piped, and link to the nearest one, and if there is more then one town it can link to, a list of pointers
}
TileNode.prototype.breakPipe=function(){
  ///when a pipe is broken, check eveverything on both ends of the pipe, and, using the searching tech, cut off flow,
}
 //tilenode now has a static attached basetile value from which all other tiles are found
//have different tile types, like desert, town, camp, arena, etc. and have them be generated randomly around the player as they move around the map, the main difference will be an Oninteract prototype function which is blank except for if pipes need repairs or easy sleep in the base case, not with special tiles



///child classes





var TownTile=function(x,y){
TileNode.call(this,x,y);
this.tileType="town";

//also has a counter for number of wells connected, has to do with flow rate later, but for now, it is mainly a shortcut so we do not have to traverse
this.wellCount=0;


 }
 var CampTile=function(x,y){
   TileNode.call(this,x,y);
   this.tileType="camp";
   this.OnInteract=function(){
  //   //do camp stuff
   }
 }
 var GuardTile=function(x,y){
   TileNode.call(this,x,y);
   this.tileType="guardpost";
   this.OnInteract=function(){
    //bribery shit and saboge stuff
   }
 }


TownTile.prototype=Object.create(TileNode); //inherit from TileNode, basically the prototype stuff I was talking about earlier
TownTile.prototype.OnInteract=function(){
  TileNode.prototype.OnInteract.call(this); //call the base class OnInteract function

  
  //do town stuff, like checking if the town has water or not, and if it does, then allow the player to interact with the town, and if it does not, then do not allow the player to interact with the town
  if(this.wellCount>0){
    //town has water, allow interaction
  }
  else{
    //town does not have water, do not allow interaction
  }
}
TownTile.prototype.placepipe=function(){
  //do town stuff for placing pipes, like checking if the pipe is connected to a well or not, and if it is, then increase the wellCount, and if it is not, then decrease the wellCount, and if the wellCount is 0, then the town is out of water, and if the wellCount is greater than 0, then the town has water
  TileNode.prototype.placepipe.call(this); //call the base class placepipe function
  if(this.sourceLinked!=false){
    if(this.sourceLinked.tileType==="well"){
      this.wellCount++;
    }
  }
}
  //If we assume we know a tile, T, and we need to interact with it, T.OnInteract()

  
  // TileNode.baseTile // 0, 0
  // TileNode.generateTile(0, 0);
  
  for(let x = 0; x < 10; x++) {
    for(let y = 0; y < 10; y++) {
      TileNode.generateTile(x, y);
    }
  }
  
  // for(let x = 0; x < 10; x++) {
  //   for(let y = 0; y < 10; y++) {
  //     console.log(TileNode.getTile(x, y));
  //   }
  // }
  
  
  
  
  desert.make();
  town.make();
  camp.make();
  arena.make();
  testGrid.make();
  
  
  playerData.spawnPos = vec2(width() / 2, height() / 2);
  // go("desert", {playerData, gameData});
  
  // Uncomment to load Town 1 scene on startup
  // playerData.spawnPosX = width() / 2;
  // playerData.spawnPosY = height() - 200;
  // go("town", {playerData, gameData});
  
  // Uncomment to load Camp scene on startup
  // playerData.spawnPosX = width() / 2;
  // playerData.spawnPosY = 300;
  // go("camp", {playerData, gameData});
  
  // Uncomment to load Arena scene on startup
  // go("arena", {playerData, gameData});
  
  // Uncomment to load testGrid scene on startup
  go("testGrid", {playerData, gameData});
  
  // const windSnd = play("wind");
  // const walkSnd = play("walk");
}  
);
/*
function makeGrid() {
  for(let x = 100; x < width(); x += 100) {
    add([
      rect(10, height()),
      
      color(BLACK),
      opacity(0.6),
      
      pos(x, 0),
      anchor("top"),
      
      stay(),
      z(10000)
    ]);
  }
  
  for(let y = 100; y < height(); y += 100) {
    add([
      rect(width(), 10),
      
      color(BLACK),
      opacity(0.6),
      
      pos(0, y),
      anchor("left"),
      
      stay(),
      z(10000)
    ]);
  }
}

*/



























///siuuuupppersecretcomment
/*
  TileNode.generaterandomtileobject=function(){

 
  };
  //get a tile based on player cordinates from the base tile....
 //for the love of all that is holy use this safely --Bharat
 TileNode.getTile=function(x, y){
  //get the tile based on player coordinates from the base tile, and return it, if it does not exist, then generate it, and return it
  var currenT=TileNode.baseTile;
  
   while(x){
   if(x<0){  
     if(currenT.prevX!==null){
      currenT=currenT.prevX;
     }else{
  var h=Math.random();
      if(h<0.7){
        currenT.prevX=new TileNode(x,y,null,TileNode.getTile(x,y-1),TileNode.getTile(x,y+1),TileNode.getTile(x+1,y));
      }
       else if(rand<0.9){
         tileArr.push(new townTile(x,y));
       }
       else if(rand<0.95){
         tileArr.push(new CampTile(x,y));
       }
     }
     x++;
  
   }else{     
    currenT=currenT.nextX;  
    x--;
 }
 
// //safety go burr
 }
 while(y){
 if(y<0){  
     currenT=currenT.prevY;
     y++;
  

   }else{
     currenT=currenT.nextY;
   y--;
   }

 }

//tilenode will have a static method called generateTiles() which generates a 50 x 50 grid of new tiles around the player when needed
//of course, with all the nexts and stuff updated with it as well so that everything is filled in, 



//need default arguments for x and y if jered would be so kind
//maybe cache the current tile so that getTile is not repeatedly starting from the orgin...maybe mostrecentTilw
 TileNode.generateTile=function(x, y){
let rand=Math.random();
      var tle;
//       //the previous tiles are all pointers 
       if(rand<0.7){
        tle=new TileNode(x,y,TileNode.getTile(x-1, y),TileNode.getTile(x,y-1),TileNode.getTile(x,y+1),TileNode.getTile(x+1,y));
      }
       else if(rand<0.9){
         tileArr.push(new townTile(x,y));
       }
       else if(rand<0.95){
         tileArr.push(new CampTile(x,y));
       }


}
*/