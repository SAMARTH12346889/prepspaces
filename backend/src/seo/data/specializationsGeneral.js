import { SPECIALIZATIONS_SEO } from "./specializations.js";
import { GENERAL_MODES_SEO } from "./generalModes.js";
import { PILOT_SOFTWARE_ENGINEER_SEO } from "./pilotSoftwareEngineer.js";
import { PILOT_BACKEND_DEVELOPER_SEO } from "./pilotBackendDeveloper.js";

export const SPECIALIZATIONS_GENERAL_SEO = {
  ...SPECIALIZATIONS_SEO,
  ...GENERAL_MODES_SEO,
  ...PILOT_SOFTWARE_ENGINEER_SEO,
  ...PILOT_BACKEND_DEVELOPER_SEO,
};
