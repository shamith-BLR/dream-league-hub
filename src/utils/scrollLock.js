// Reference-counted body scroll lock so a modal and the mobile menu never fight over it.
let locks = 0;
export function lockScroll() {
  if (locks++ === 0) document.body.style.overflow = 'hidden';
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks === 0) document.body.style.overflow = '';
  };
}
