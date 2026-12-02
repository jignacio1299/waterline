import { DayNightCycle } from "./day-night.js";
import { TileNode } from "./tilenode.js";

// Persistent world state: clock, suspicion, active pipes, and guard raids.
var GameData = function(){
    DayNightCycle.call(this,90,60);
    // Compatibility aliases: all scenes share this one clock and world.
    this.world = this;
    this.dayNightCycle = this;
    // Here since old code assumed world and dayNightCycle were different objects

    this.currentTile = null;
    this.activeLocation = null;
    this.desertReturn = null;
    this.suspicion = 0;
    this.highDawns = 0;
    this.raidThreshold = 60;
    this.raidDelayDays = 2;
    this.guardRadius = 4;
    this.raidLimit = 2;
    this.raidDuration = 6; // travel plus time spent attacking
    this.raidAttackTime = 2;
    this.pipesDestroyed = 0;
    this.lastRaid = null;
    this.pipes = Object.create(null);
    this.raids = [];
    this.raidId = 0;
    this.message = "Find scrap, build pipes, and visit a town after dark.";
};
GameData.prototype = Object.create(DayNightCycle.prototype);
GameData.prototype.addSuspicion = function(amount){
    this.suspicion = Math.max(0,Math.min(100,this.suspicion+amount));
    if(this.suspicion < this.raidThreshold) this.highDawns = 0;
};
GameData.prototype.nearestGuard = function(T){
    var best = null, distance = this.guardRadius+1;
    for(var dx=-this.guardRadius;dx<=this.guardRadius;dx++){
        for(var dy=-this.guardRadius;dy<=this.guardRadius;dy++){
            var d = Math.abs(dx)+Math.abs(dy);
            if(d>=distance) continue;
            var G = TileNode.tileArr[(T.x+dx)+","+(T.y+dy)];
            if(G && G.tileType === "guardpost"){best=G; distance=d;}
        }
    }
    return best ? {tile:best,distance:distance} : null;
};
GameData.prototype.observeDig = function(T){
    if(this.nearestGuard(T)) this.addSuspicion(this.isNight?1:2);
};
GameData.prototype.registerPipe = function(T){
    T.pipeVersion = (T.pipeVersion || 0)+1;
    this.pipes[T.x+","+T.y] = T;
    this.addSuspicion(this.nearestGuard(T) ? (this.isNight?4:7) : 2);
};
GameData.prototype.unregisterPipe = function(T){
    delete this.pipes[T.x+","+T.y];
    // An old patrol must not destroy a newly installed replacement.
    for(var i=this.raids.length-1;i>=0;i--)
        if(this.raids[i].target === T) this.raids.splice(i,1);
};
GameData.prototype.getRaidText = function(){
    if(this.raids.length){
        var next = this.raids[0];
        for(var i=1;i<this.raids.length;i++) if(this.raids[i].end<next.end) next=this.raids[i];
        return "RAID: "+this.raids.length+" patrol(s), next strike ("+next.target.x+", "+next.target.y+") in "+Math.max(0,Math.ceil(next.end-this.elapsed))+"s";
    }
    if(this.suspicion>=this.raidThreshold) return "Guard alert: "+this.highDawns+"/"+this.raidDelayDays+" high-suspicion dawns";
    return "Pipes destroyed by guards: "+this.pipesDestroyed;
};
GameData.prototype.bribe = function(playerData){
    if(this.suspicion === 0 || playerData.money < 25) return false;
    playerData.money -= 25;
    this.addSuspicion(-30);
    this.message = "Informant paid. Suspicion reduced by 30.";
    return true;
};
// One daily pass over active pipes, not the entire explored map.
GameData.prototype.atDawn = function(){
    var targets = Object.create(null), exposed = 0;
    for(var key in this.pipes){
        var T = this.pipes[key], G = this.nearestGuard(T);
        if(!T.pipeNetwork || !G) continue;
        exposed++;
        var gkey = G.tile.x+","+G.tile.y;
        if(!targets[gkey] || G.distance < targets[gkey].distance)
            targets[gkey] = {guard:G.tile,target:T,distance:G.distance};
    }
    this.addSuspicion(exposed ? Math.min(15,3+2*exposed) : -5);
    this.highDawns = this.suspicion >= this.raidThreshold ? this.highDawns+1 : 0;
    if(this.day < 3 || this.highDawns < this.raidDelayDays) return;
    var count = 0, busy = Object.create(null), targeted = Object.create(null);
    for(var i=0;i<this.raids.length;i++){
        var R=this.raids[i];
        busy[[R.guard.x,R.guard.y]]=true;
        targeted[[R.target.x,R.target.y]]=true;
    }
    for(var key in targets){
        if(count >= this.raidLimit) break;
        var R = targets[key];
        var targetKey = R.target.x+","+R.target.y;
        if(busy[key] || targeted[targetKey]) continue;
        targeted[targetKey] = true;
        this.raids.push({id:++this.raidId,guard:R.guard,target:R.target,
            version:R.target.pipeVersion, start:this.elapsed,
            attackAt:this.elapsed+Math.max(0,this.raidDuration-this.raidAttackTime),
            end:this.elapsed+this.raidDuration});
        count++;
    }
    if(count) this.message = "Guard patrols dispatched! "+count+" pipe(s) under threat.";
};
GameData.prototype.finishRaids = function(){
    for(var i=this.raids.length-1;i>=0;i--){
        var R = this.raids[i];
        if(this.elapsed < R.end) continue;
        this.raids.splice(i,1);
        if(!R.target.pipeNetwork || R.target.pipeVersion !== R.version) continue;
        R.target.breakPipe();
        R.target.pipeDamaged = true;
        this.pipesDestroyed++;
        this.lastRaid = {day:this.day,x:R.target.x,y:R.target.y,time:this.elapsed};
        this.message = "Guards destroyed pipe at ("+R.target.x+", "+R.target.y+").";
    }
};
// Give the shared clock the next patrol deadline so large time jumps
// cannot skip attacks or process them after a later dawn.
GameData.prototype.nextEventTime = function(){
    var next = Infinity;
    for(var i=0;i<this.raids.length;i++) next = Math.min(next,this.raids[i].end);
    return next;
};
GameData.prototype.onAdvance = function(){ this.finishRaids(); };
GameData.prototype.atDusk = function(){
    this.message = "Night markets open in towns. Enter a town and press M.";
};

export { GameData };
