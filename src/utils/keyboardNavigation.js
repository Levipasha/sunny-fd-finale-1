// Keyboard navigation helpers for inputs

/**
 * Returns a keydown handler that, on Enter, focuses the next/previous
 * input with class "order-qty-input" within the provided container element.
 * - Enter: next
 * - Shift+Enter: previous
 * Selects the value of the focused input for quick overwrite.
 * Works across all recipe blocks and tables.
 */
export function createEnterKeyHandler(getContainerElement) {
  return function handleKeyDown(event) {
    if (event.key !== 'Enter') return;

    const container = typeof getContainerElement === 'function'
      ? getContainerElement()
      : getContainerElement;
    
    // If no specific container, search the entire document
    const searchContainer = container || document;
    
    const inputs = searchContainer.querySelectorAll('input.order-qty-input');
    if (!inputs || inputs.length === 0) return;

    event.preventDefault();

    const current = event.currentTarget;
    const list = Array.from(inputs);
    const index = list.indexOf(current);
    if (index === -1) return;

    const direction = event.shiftKey ? -1 : 1;
    let nextIndex = index + direction;

    // Wrap around if we reach the end
    if (nextIndex >= list.length) {
      nextIndex = 0; // Go to first input
    } else if (nextIndex < 0) {
      nextIndex = list.length - 1; // Go to last input
    }

    const nextEl = list[nextIndex];
    if (nextEl && !nextEl.disabled && nextEl.offsetParent !== null) {
      nextEl.focus();
      try { 
        nextEl.select && nextEl.select(); 
      } catch (_) {}
    }
  };
}


