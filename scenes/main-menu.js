import { startSceneAudio } from "../scripts/sound.js";


let gamepads = navigator.getGamepads();
let gp = Array.from(gamepads).find(gamepad => gamepad !== null);

export function make(startRun) {
  scene("mainMenu", () => {
    drawYard();
    startSceneAudio(null);
    add([
      text("Waterline", { size: 115 }), pos(750, 326), anchor("center"), color(rgb(54, 39, 29)), rotate(-2)
    ]);
    add([rect(389, 4), pos(746, 398), anchor("center"), color(rgb(113, 77, 50)), rotate(-2)]);

    const choices = [startRun, () => go("menuControls")];
    let selected = 0, leaving = false;
    function open(index) {
      if (leaving) return;
      leaving = true;
      choices[index]();
    }
    const buttons = [
      menuButton("Play", 497, () => open(0), "menuPlay"),
      menuButton("Controls", 598, () => open(1), "menuControlsButton")
    ];
    function select(index) {
      selected = index;
      for (let i = 0; i < buttons.length; i++) {
        buttons[i].color = i === selected ? rgb(234, 201, 127) : rgb(250, 230, 180);
      }
    }
    for (let i = 0; i < buttons.length; i++) buttons[i].onHover(() => select(i));
    onButtonPress("moveUp", () => select(1 - selected));
    onButtonPress("moveDown", () => select(1 - selected));
    onButtonPress("confirm", () => open(selected));
    onButtonPress("nextLesson", () => open(0));
    select(0);
    
      add([
      text("Keyboard: Arrow Keys or Click with Mouse \n                                  OR \n                      Controller: D-Pad", { size: 23 }), pos(750, 705),
      anchor("center"), color(rgb(76, 52, 39))
    ]);
    
  });

  scene("menuControls", () => {
    drawYard();
    startSceneAudio(null);
    // drawPaper(738, 626, 575);
    add([text("Controls", { size: 63 }), pos(750, 329), anchor("center"), color(rgb(54, 39, 29)), rotate(-2)]);
    add([
      text("WASD, arrows, or left stick   Move\n" +
        "C / L3   Continue the tutorial\nQ / Y   Dig\n" +
        "P / A   Lay or repair a pipe\nV / B   Collect or deliver water\n" +
        "R / LT   Town water report\nF / RT   Defend a pipe\nE / Start   Inventory\nU / R3   Mute", { size: 29, lineSpacing: 9 }),
      pos(476, 395), color(rgb(54, 39, 29))
    ]);
    const back = () => go("mainMenu");
    menuButton("Back", 829, back, "menuBack");
    onButtonPress("back", back);
    onButtonPress("confirm", back);
  });
}

function drawYard() {
  setBackground(rgb(213, 187, 130));
  add([rect(width(), 256), pos(0, 944), color(rgb(190, 147, 94))]);
  add([sprite("cactus"), pos(222, 900), scale(0.59), anchor("bot")]);
  add([sprite("cactus"), pos(340, 800), scale(0.32), anchor("bot")]);
  add([sprite("cactus"), pos(1250, 900), scale(0.59), anchor("bot")]);
  add([sprite("cactus"), pos(1132, 800), scale(0.32), anchor("bot")]);
  
}


function menuButton(label, y, action, tag) {
  const button = add([
    rect(386, 71, { radius: 3 }), pos(750, y), anchor("center"), color(rgb(250, 230, 180)),
    outline(3, { color: rgb(84, 59, 39) }), area(), tag
  ]);
  button.add([text(label, { size: 35 }), pos(0, 0), anchor("center"), color(rgb(54, 39, 29))]);
  button.onClick(action);
  return button;
}
