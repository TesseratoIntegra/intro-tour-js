/**
 * Wait for an element to appear in the DOM
 * @param selector CSS selector for the element
 * @param timeout Maximum time to wait in milliseconds
 * @returns Promise that resolves to true if found, false if timeout
 */
export declare function waitForElement(selector: string | undefined, timeout?: number): Promise<boolean>;
/**
 * Create and append an element to the DOM
 * @param tag HTML tag name
 * @param className CSS class name
 * @param innerHTML Inner HTML content
 * @param parent Parent element (defaults to document.body)
 * @returns The created element
 */
export declare function createElement<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, innerHTML?: string, parent?: HTMLElement): HTMLElementTagNameMap[K];
/**
 * Remove an element from the DOM with animation
 * @param element Element to remove
 * @param animationClass CSS class for exit animation
 * @param duration Animation duration in milliseconds
 */
export declare function removeElementWithAnimation(element: HTMLElement, animationClass?: string, duration?: number): void;
