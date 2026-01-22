/**
 * Wait for an element to appear in the DOM
 * @param selector CSS selector for the element
 * @param timeout Maximum time to wait in milliseconds
 * @returns Promise that resolves to true if found, false if timeout
 */
export function waitForElement(selector: string | undefined, timeout: number = 3000): Promise<boolean> {
  if (!selector) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const startTime = Date.now();

    const checkElement = (): void => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(true);
        return;
      }

      if (Date.now() - startTime >= timeout) {
        console.warn(`IntroTour: Element "${selector}" not found after ${timeout}ms`);
        resolve(false);
        return;
      }

      requestAnimationFrame(checkElement);
    };

    // Small delay before starting to check
    setTimeout(checkElement, 100);
  });
}

/**
 * Create and append an element to the DOM
 * @param tag HTML tag name
 * @param className CSS class name
 * @param innerHTML Inner HTML content
 * @param parent Parent element (defaults to document.body)
 * @returns The created element
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  innerHTML?: string,
  parent: HTMLElement = document.body
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (innerHTML) {
    element.innerHTML = innerHTML;
  }
  parent.appendChild(element);
  return element;
}

/**
 * Remove an element from the DOM with animation
 * @param element Element to remove
 * @param animationClass CSS class for exit animation
 * @param duration Animation duration in milliseconds
 */
export function removeElementWithAnimation(
  element: HTMLElement,
  animationClass?: string,
  duration: number = 300
): void {
  if (animationClass) {
    element.classList.add(animationClass);
  }
  setTimeout(() => {
    element.remove();
  }, duration);
}
