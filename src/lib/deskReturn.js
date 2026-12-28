/**
 * Where the visitor was when they opened Phoebe's Desk, so closing it
 * puts them back on the same page, at the same scroll position, with the
 * same Projects shelf books pulled out.
 */
let pending = null;

export function captureDeskOrigin(view) {
  const scroller = document.querySelector(".shared-layout__content--v3");
  const shelves = {};
  document.querySelectorAll(".app-content-layer.is-active .project-shelf").forEach((shelf) => {
    const books = [...shelf.querySelectorAll(".shelf-book")];
    const open = books.findIndex((book) => book.classList.contains("is-open"));
    if (shelf.id && open > 0) shelves[shelf.id] = open;
  });
  return { view, scrollTop: scroller?.scrollTop ?? 0, shelves };
}

export function beginDeskReturn(origin) {
  pending = origin;
}

export function peekDeskReturn() {
  return pending;
}

export function endDeskReturn() {
  pending = null;
}
