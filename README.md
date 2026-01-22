# intro-tour-js

Advanced guided tour library built on [Intro.js](https://introjs.com/) - works with **any JavaScript framework** or vanilla JS.

## Features

- **Universal** - Works with Angular, React, Vue, vanilla JS
- **TypeScript** - Full type definitions included
- **Themeable** - CSS Variables for easy customization
- **Persistence** - Auto-save and restore tour progress
- **Modal Steps** - Highlight modals during the tour
- **Required Actions** - Block progress until user completes an action
- **Callbacks** - Rich event system for complete control
- **Lightweight** - Just a wrapper around Intro.js

## Installation

```bash
npm install intro-tour-js intro.js
```

## Quick Start

```javascript
import { IntroTour } from 'intro-tour-js';
import 'intro.js/introjs.css';
import 'intro-tour-js/dist/intro-tour.css';

const tour = new IntroTour({
  nextLabel: 'Next',
  prevLabel: 'Previous',
  doneLabel: 'Done',
  skipLabel: 'Skip'
});

tour.start([
  {
    title: 'Welcome!',
    intro: 'This is your dashboard.'
  },
  {
    element: '.sidebar',
    title: 'Navigation',
    intro: 'Use the sidebar to navigate.',
    position: 'right'
  },
  {
    element: '#create-btn',
    title: 'Create',
    intro: 'Click here to create a new item.',
    requireAction: true
  }
]);
```

## Configuration

```typescript
const tour = new IntroTour({
  // Labels
  nextLabel: 'Next',
  prevLabel: 'Previous',
  doneLabel: 'Done',
  skipLabel: 'Skip',

  // Behavior
  showProgress: true,
  showBullets: false,
  exitOnOverlayClick: false,
  exitOnEsc: true,
  scrollToElement: true,
  scrollPadding: 30,
  overlayOpacity: 0.7,
  disableInteraction: false,

  // Storage
  storagePrefix: 'my_app_tour_',
  useLocalStorage: true,

  // Theme
  theme: {
    primaryColor: '#c9a86c',
    primaryHover: '#b8956a',
    textColor: '#1f2937',
    borderRadius: '12px'
  },

  // Congratulations
  congratulations: {
    enabled: true,
    title: 'Congratulations!',
    message: 'You completed the tour.',
    buttonText: 'Get Started'
  }
});
```

## API

### Core Methods

| Method | Description |
|--------|-------------|
| `start(steps, startFrom?)` | Start the tour |
| `next()` | Go to next step |
| `previous()` | Go to previous step |
| `goTo(step)` | Go to specific step (0-indexed) |
| `exit()` | Exit the tour |
| `getCurrentStep()` | Get current step index |
| `isRunning()` | Check if tour is running |

### Persistence

| Method | Description |
|--------|-------------|
| `hasCompleted(tourId?)` | Check if tour was completed |
| `markCompleted(tourId?)` | Mark tour as completed |
| `reset(tourId?)` | Reset tour state |
| `resume()` | Resume from saved step |

### Callbacks

| Method | Description |
|--------|-------------|
| `onComplete(callback)` | Called when tour completes |
| `onExit(callback)` | Called when tour exits |
| `onStepChange(callback)` | Called on each step change |
| `onBeforeChange(callback)` | Called before step change (return false to prevent) |

### Modal Steps

| Method | Description |
|--------|-------------|
| `showModalStep(config)` | Highlight a modal |
| `completeModalStep()` | Complete modal step and continue |
| `hasModalStepPending()` | Check if modal step is pending |
| `actionCompleted()` | Notify action completed (auto-advance) |

## TourStep Interface

```typescript
interface TourStep {
  element?: string | HTMLElement;  // CSS selector or element
  title?: string;                   // Step title
  intro: string;                    // Step content (HTML supported)
  position?: 'top' | 'bottom' | 'left' | 'right' | 'floating';
  requireAction?: boolean;          // Hide next button until action
  tooltipClass?: string;            // Additional CSS class
  highlightClass?: string;          // Class for highlighted element
}
```

## Theming

Override CSS variables to customize the tour:

```css
:root {
  --intro-tour-primary: #667eea;
  --intro-tour-primary-hover: #5a67d8;
  --intro-tour-text: #1a202c;
  --intro-tour-text-muted: #718096;
  --intro-tour-bg: #ffffff;
  --intro-tour-radius: 16px;
  --intro-tour-max-width: 450px;
  --intro-tour-overlay: rgba(0, 0, 0, 0.75);
}
```

## Framework Examples

### Angular

```typescript
import { Injectable } from '@angular/core';
import { IntroTour, TourStep } from 'intro-tour-js';

@Injectable({ providedIn: 'root' })
export class TourService {
  private tour = new IntroTour({
    nextLabel: 'Próximo',
    prevLabel: 'Anterior'
  });

  startDashboardTour(): void {
    const steps: TourStep[] = [
      { title: 'Bem-vindo!', intro: 'Este é o painel.' },
      { element: '.sidebar', intro: 'Menu lateral', position: 'right' }
    ];
    this.tour.start(steps);
  }
}
```

### React

```tsx
import { IntroTour } from 'intro-tour-js';
import 'intro-tour-js/dist/intro-tour.css';

const tour = new IntroTour();

function App() {
  const startTour = () => {
    tour.start([
      { title: 'Welcome!', intro: 'This is your app.' },
      { element: '#nav', intro: 'Navigate here', position: 'bottom' }
    ]);
  };

  return <button onClick={startTour}>Start Tour</button>;
}
```

### Vue

```vue
<script setup>
import { IntroTour } from 'intro-tour-js';
import 'intro-tour-js/dist/intro-tour.css';

const tour = new IntroTour();

const startTour = () => {
  tour.start([
    { title: 'Welcome!', intro: 'This is your app.' },
    { element: '.sidebar', intro: 'Navigation', position: 'right' }
  ]);
};
</script>

<template>
  <button @click="startTour">Start Tour</button>
</template>
```

### Vanilla JavaScript

```html
<script src="https://unpkg.com/intro.js/intro.min.js"></script>
<script src="https://unpkg.com/intro-tour-js/dist/intro-tour.umd.js"></script>
<link rel="stylesheet" href="https://unpkg.com/intro.js/introjs.css">
<link rel="stylesheet" href="https://unpkg.com/intro-tour-js/dist/intro-tour.css">

<script>
  const tour = new IntroTour.IntroTour();

  document.getElementById('start-tour').onclick = () => {
    tour.start([
      { title: 'Welcome!', intro: 'This is your website.' },
      { element: '#nav', intro: 'Main navigation' }
    ]);
  };
</script>
```

## Required Action Steps

Block the "Next" button until the user completes an action:

```javascript
// Define step with requireAction
tour.start([
  {
    element: '#create-btn',
    title: 'Create Item',
    intro: 'Click this button to create a new item.',
    requireAction: true
  }
]);

// In your button click handler
document.getElementById('create-btn').onclick = () => {
  // Do something...
  tour.actionCompleted(); // Advances to next step
};
```

## Modal Steps

Highlight a modal during the tour:

```javascript
// When modal opens
function openModal() {
  showModal();

  if (tour.isRunning()) {
    tour.showModalStep({
      title: 'Create New Item',
      description: 'Fill out the form and click <strong>Save</strong>.',
      selector: '.modal'
    });
  }
}

// After saving
function saveModal() {
  // Save logic...
  closeModal();
  tour.completeModalStep(); // Continues the tour
}
```

## Auto-Restore

The tour automatically saves progress and can resume after page reload:

```javascript
const tour = new IntroTour({
  useLocalStorage: true,
  storagePrefix: 'my_app_tour_'
});

// Check if tour was already completed
if (!tour.hasCompleted()) {
  tour.start(steps);
}
```

## License

MIT
