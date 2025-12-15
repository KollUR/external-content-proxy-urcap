import {
  registerSidebarBehavior,
  SidebarItemBehaviors,
} from "@universal-robots/contribution-api";

const behaviors: SidebarItemBehaviors = {
  factory: () => {
    return {
      type: "sko-inc-proxy-test-proxy-test-bar",
      version: "1.0.0",
    };
  },
};

registerSidebarBehavior(behaviors);
