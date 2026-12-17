// Pass-through subscription handler: every signed-in board gets every change.
// (No filter: the board is shared, and the payload is just "something changed".)
export function request() {
  return { payload: null };
}

export function response() {
  return null;
}
