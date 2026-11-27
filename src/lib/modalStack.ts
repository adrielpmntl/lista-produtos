const stack: symbol[] = [];
const BASE_Z_INDEX = 100;

export function pushModal(id: symbol): number {
  stack.push(id);
  if (stack.length === 1) document.body.style.overflow = 'hidden';
  return BASE_Z_INDEX + stack.length * 2;
}

export function removeModal(id: symbol): void {
  const index = stack.indexOf(id);
  if (index >= 0) stack.splice(index, 1);
  if (stack.length === 0) document.body.style.overflow = '';
}

export function isTopModal(id: symbol): boolean {
  return stack[stack.length - 1] === id;
}
