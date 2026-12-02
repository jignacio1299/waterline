export const lessons = [
  ["Getting around", "Move with WASD, the arrows, or the left stick. Walk into a town or camp to enter."],
  ["Dig for parts", "Q / West digs the tile under you once. E / Start opens your bag. Save scrap for pipes."],
  ["Use the well", "The starter well is east of Town 1. Stand on its blue marker and press V / South to collect water."],
  ["Bring water to town", "Enter Town 1 to see its reservoir. Press V / South to deliver up to 3 L."],
  ["Connect the well", "P / East lays a pipe for 1 scrap. Pipe the starter well, then enter Town 1 and press P there too."],
  ["Night market", "At camp, N / North can advance time to night. In town, M / RB opens the market after dark."],
  ["Camp workbench", "Walk onto the workbench at camp. Choose Turret A and press Enter / South to craft it."],
  ["Defend a pipe", "F / RT enters a pipe's arena. Place your device with F / South. Esc / East takes you back."],
  ["Watch suspicion", "When the barrier lifts, guards watch your pipes. You can bribe an informant at a guard tower. 120 ends the run."],
  ["Lift the barrier", "Next dawn the wider desert opens. Keep towns supplied and defend pipes when a patrol comes."],
];

export function showTutorial(world) {
  if (!world?.inTutorial?.()) return;
  const arena = getSceneName() === "arena";
  const ink = rgb(57, 44, 35);
  const note = add([
    rect(600, 183, { radius: 4 }), pos(arena ? 874 : 614, arena ? 164 : 10),
    color(rgb(247, 226, 178)), outline(3, { color: ink }), fixed(), z(2100), "tutorialNote"
  ]);
  const title = note.add([text("", { size: 28 }), pos(15, 10), color(ink)]);
  const body = note.add([text("", { size: 22, width: 565, lineSpacing: 4 }), pos(15, 51), color(ink)]);
  const button = note.add([
    rect(195, 37, { radius: 3 }), pos(386, 131), color(rgb(231, 205, 146)), outline(2, { color: ink }), area(),
    "tutorialContinue"
  ]);
  button.add([text("Next day (C / L3)", { size: 20 }), pos(98, 18), anchor("center"), color(ink)]);

  function showDay() {
    const [heading, copy] = lessons[world.day - 1];
    title.text = "Day " + world.day + "/" + lessons.length + " - " + heading;
    body.text = copy;
  }
  function nextDay() {
    if (!world.inTutorial() || world.gameOver) return;
    world.continueTutorial();
    if (world.inTutorial()) showDay();
    else note.destroy();
  }

  showDay();
  onButtonPress("nextLesson", nextDay);
  button.onClick(nextDay);
}
