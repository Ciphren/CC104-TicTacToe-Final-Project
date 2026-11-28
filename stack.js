export class Stack {
  constructor() {
    // Internal array that holds the stacked items.
    // We only ever add/remove from the END of this array so it behaves as a stack.
    this.items = [];
  }

  /**
   * Push a new item onto the top of the stack.
   * @param {*} item - The value to store (a move object for our game).
   */
  push(item) {
    this.items.push(item);
  }

  /**
   * Remove and return the item on top of the stack.
   * Returns undefined if the stack is empty.
   */
  pop() {
    if (this.isEmpty()) {
      return undefined;
    }
    return this.items.pop();
  }

  /**
   * Look at the item on top of the stack WITHOUT removing it.
   * Returns undefined if the stack is empty.
   */
  peek() {
    if (this.isEmpty()) {
      return undefined;
    }
    return this.items[this.items.length - 1];
  }

  /**
   * Return true when the stack has no items.
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Return the number of items currently in the stack.
   */
  size() {
    return this.items.length;
  }

  /**
   * Remove every item from the stack.
   */
  clear() {
    this.items = [];
  }
}
