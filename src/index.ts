// Main class
export { IntroTour } from './core/tour';

// Types
export type {
  TourStep,
  TooltipPosition,
  ModalStepConfig
} from './types/tour-step';

export type {
  TourConfig,
  TourTheme,
  CongratulationsConfig
} from './types/tour-config';

// Storage (for advanced use)
export { TourStorage } from './core/storage';

// Utils (for advanced use)
export { waitForElement, createElement } from './utils/dom';
