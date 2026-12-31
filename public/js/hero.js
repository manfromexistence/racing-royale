// Optional hero-ability hook. The built-in person controller already provides
// full on-foot movement, so `move()` returns false to let `updatePerson()` run.
// Kept as a small, self-contained module so the static web entry point has no
// missing imports on a fresh clone (Tauri or Google AI Studio preview).
export class Hero {
  constructor(controllerManager, cameraSystem, destructionSystem, trafficSystem, allColliders, waterLevel, selectMode) {
    this.controllerManager = controllerManager;
    this.cameraSystem = cameraSystem;
    this.destructionSystem = destructionSystem;
    this.trafficSystem = trafficSystem;
    this.allColliders = allColliders;
    this.waterLevel = waterLevel;
    this.selectMode = selectMode;
    this.active = false;
  }

  // Returning false delegates to the standard on-foot controller.
  move() {
    return false;
  }

  update() {}
}
