import { envConfig } from "../config.js";
import { e2cService } from "./e2c.service.js";
import { runpodService } from "./runpod/runpod.service.js";

class ServicesInstanceContainer {
  private instanceService: typeof e2cService | typeof runpodService;

  constructor() {
    const WORKING_INSTANCE_SERVICE = envConfig.WORKING_INSTANCE_SERVICE;

    if (WORKING_INSTANCE_SERVICE === "aws") {
      this.instanceService = e2cService;
    } else if (WORKING_INSTANCE_SERVICE === "runpod") {
      this.instanceService = runpodService;
    } else {
      throw new Error(`Unsupported WORKING_INSTANCE_SERVICE: ${WORKING_INSTANCE_SERVICE}`);
    }
  }

  isInstanceRunning(id: string) {
    return this.instanceService.isInstanceRunning(id);
  }

  startInstanceIfStopped(id: string) {
    return this.instanceService.startInstanceIfStopped(id);
  }

  stopInstanceIfRunning(id: string) {
    return this.instanceService.stopInstanceIfRunning(id);
  }
}

export const servicesInstanceContainer = new ServicesInstanceContainer();
