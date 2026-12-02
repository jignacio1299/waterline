const windLevels = { desert: 0.30, camp: 0.24, town: 0.11, arena: 0.26, guardpost: 0.04 };
const footstepLevel = 2.6; // The original recording is much quieter than the wind.
const cues = {
  dig: { file: "dig", volume: 0.23 },
  water: { file: "water", volume: 0.25 },
  place: { file: "place", volume: 0.28 },
  craft: { file: "craft", volume: 0.27 },
  trapA: { file: "trap_a", volume: 0.38 },
  trapB: { file: "trap_b", volume: 0.32 },
  trapC: { file: "trap_c", volume: 0.29 },
  turret: { file: "turret", volume: 0.28 },
  raidWarning: { file: "raid_warning", volume: 0.27 },
  raidWin: { file: "raid_win", volume: 0.30 },
  raidLoss: { file: "raid_loss", volume: 0.32 },
};

let game;
let wind;
let footsteps;
let muted = false;
const lastPlayed = new Map();

export function initSound(kaplayContext) {
  game = kaplayContext;
  game.loadSound("wind", "assets/sounds/wind_sfx.mp3");
  game.loadSound("walk", "assets/sounds/sand_walk_sfx.mp3");
  for (const [name, cue] of Object.entries(cues)) {
    game.loadSound(name, "assets/sounds/" + cue.file + "_sfx.wav");
  }

  // Use the original browser events so audio can unlock on the first gesture.
  window.addEventListener("pointerdown", resumeAudio, true);
  window.addEventListener("keydown", resumeAudio, true);
}

function resumeAudio() {
  if (game.audioCtx.state === "suspended" && !document.hidden && !game.debug.paused) {
    game.audioCtx.resume().catch(() => {});
  }
}

export function playCue(name) {
  if (muted || game.audioCtx.state !== "running") return;
  const now = game.audioCtx.currentTime;
  // Combine simultaneous copies of the same cue, such as a turret burst.
  if (now - (lastPlayed.get(name) ?? -Infinity) < 0.07) return;
  lastPlayed.set(name, now);
  game.play(name, { volume: cues[name].volume });
}

function fadeVolume(sound, target, rate) {
  const change = target - sound.volume;
  if (change === 0) return;
  sound.volume = Math.abs(change) < 0.001 ? target : sound.volume + change * Math.min(1, game.dt() * rate);
}

export function startSceneAudio(player, world) {
  const windLevel = windLevels[game.getSceneName()] ?? 0;
  // Reuse one player for each loop. The wind keeps its position across scenes.
  wind ??= game.play("wind", { loop: true, volume: 0 });
  footsteps ??= game.play("walk", { loop: true, volume: 0, paused: true });

  const previousPos = player && { x: player.pos.x, y: player.pos.y };
  let lastResult = world?.lastDefense;
  const announced = new Set();
  for (const raid of world?.raids ?? []) if (raid.phase === "warning") announced.add(raid.id);
  let triedControllerAudio = false;
  game.onGamepadButtonPress(() => {
    if (triedControllerAudio) return;
    triedControllerAudio = true;
    resumeAudio();
  });
  game.onButtonPress("muteSound", () => {
    muted = !muted;
    game.setVolume(muted ? 0 : 1);
  });

  game.onUpdate(() => {
    fadeVolume(wind, windLevel, 3);
    if (player) {
      // Movement comes from the sprite position, so keyboard, stick and D-pad agree.
      const moving = player.pos.x !== previousPos.x || player.pos.y !== previousPos.y;
      previousPos.x = player.pos.x;
      previousPos.y = player.pos.y;
      if (moving && footsteps.paused) footsteps.paused = false;
      fadeVolume(footsteps, moving ? footstepLevel : 0, moving ? 18 : 24);
      if (!moving && footsteps.volume < 0.015 && !footsteps.paused) footsteps.paused = true;
    }

    // Raid notices still play if the player has left the arena.
    if (!world) return;
    for (const raid of world.raids) {
      if (raid.phase !== "warning" || announced.has(raid.id)) continue;
      announced.add(raid.id);
      playCue("raidWarning");
    }
    for (const id of announced) {
      if (!world.raids.some(raid => raid.id === id)) announced.delete(id);
    }
    if (lastResult !== world.lastDefense) {
      lastResult = world.lastDefense;
      if (lastResult) playCue(lastResult.success ? "raidWin" : "raidLoss");
    }
  });

  game.onSceneLeave(nextScene => {
    footsteps.volume = 0;
    footsteps.paused = true;
    if (!(nextScene in windLevels)) wind.volume = 0;
  });
}
