import { playCue, startSceneAudio } from "../scripts/sound.js";

export function make(startRun) {
  scene("gameOver", ({ gameData }) => {
    setBackground(rgb(42, 32, 30));
    startSceneAudio(null, gameData);
    playCue("raidLoss");

    const panel = add([
      rect(800, 370, { radius: 12 }), pos(width() / 2, height() / 2), anchor("center"),
      color(rgb(53, 45, 42)), outline(3, { color: rgb(105, 78, 67) }), fixed()
    ]);
    panel.add([text("Game over", { size: 50 }), pos(0, -106), anchor("center"), color(WHITE)]);
    panel.add([
      text("Suspicion: " + gameData.suspicion + "/" + gameData.suspicionLimit, { size: 30 }),
      pos(0, -28), anchor("center"), color(rgb(255, 135, 116))
    ]);
    panel.add([
      text("The guards shut down your operation.", { size: 23 }),
      pos(0, 24), anchor("center"), color(WHITE)
    ]);

    const restartButton = panel.add([
      rect(385, 62, { radius: 8 }), pos(0, 108), anchor("center"),
      color(rgb(101, 125, 112)), area(), "restartRun"
    ]);
    restartButton.add([text("Restart (Enter / South)", { size: 24 }), pos(0, 0), anchor("center"), color(WHITE)]);

    let leaving = false;
    function restart() {
      if (leaving) return;
      leaving = true;
      startRun();
    }
    function returnToMenu() {
      if (leaving) return;
      leaving = true;
      go("mainMenu");
    }
    onButtonPress("confirm", restart);
    onButtonPress("back", returnToMenu);
    restartButton.onClick(restart);
    const menuButton = panel.add([
      text("Main menu (Esc / East)", { size: 22 }), pos(0, 155), anchor("center"), color(WHITE), area()
    ]);
    menuButton.onClick(returnToMenu);
  });
}
