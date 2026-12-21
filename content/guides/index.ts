import type { ComponentType } from "react";
import Installation from "./installation";
import Introduction from "./introduction";
import Principles from "./principles";
import Theming from "./theming";

export const guides: Record<string, ComponentType | undefined> = {
  introduction: Introduction,
  installation: Installation,
  principles: Principles,
  theming: Theming,
};
