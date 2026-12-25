// Pixel icons use a shared sixteen-unit grid.
const paths = {
  bell: '<path fill="#b65d16" d="M6 1h4v2h2v2h1v5h2v3H1v-3h2V5h1V3h2zM6 13h4v2H6z"/><path fill="#ffbb15" d="M7 1h2v2h2v2h1v5h2v2H2v-2h2V5h1V3h2zM7 13h2v2H7z"/><path fill="#fff6aa" d="M6 4h3v1H7v2H6v2H5V6h1zM2 10h11v1H2z"/>',
  map: '<path fill="#ffd771" d="M0 3l5-2 6 2 5-2v12l-5 2-6-2-5 2z"/><path fill="#e98936" d="M5 1l6 2v12l-6-2z"/><path fill="#fff3b1" d="M1 5l3-2v4L1 9zM12 8l3-2v5l-3 2z"/><path fill="#b5223b" d="M6 4h2v1h1V4h2v2h-1v1h1v2H9V8H8v1H6V7h1V6H6z"/>',
  dash: '<path fill="#49c3ff" d="M0 4h4v2H0zm2 3h4v2H2zm-2 3h4v2H0z"/><path fill="#c3f6ff" d="M4 2h3v2h2v2h2v4H9v2H7v2H4v-2h2v-2h2V6H6V4H4z"/><path fill="#fff" d="M9 2h3v2h2v2h2v4h-2v2h-2v2H9v-2h2v-2h2V6h-2V4H9z"/>',
  play: '<path fill="#ffd335" d="M3 1h2v1h2v2h3v2h3v1h2v3h-2v1h-3v2H7v2H5v1H3z"/><path fill="#fffabc" d="M3 1h2v1h2v2h3v2h3v1h2v1h-3V7H9V5H6V4H4v9H3z"/>',
  trophy:
    '<path fill="#da780d" d="M3 1h10v1h3v5h-1v1h-2v1h-2v1H9v2h2v2h2v2H3v-2h2v-2h2v-2H5V9H3V8H1V7H0V2h3zm0 3H1v2h1v1h2zm10 0h2v2h-1v1h-2z" fill-rule="evenodd"/><path fill="#ffcc26" d="M0 2h4V1h9v1h3v4h-1V3h-2V6h-1v2h-2v1H8v4h3v1H5v-1h2V9H5V8H4V6H3V3H1v3H0zM3 14h10v1H3z"/><path fill="#fffbc1" d="M3 1h9v1H5v4H4V2H3zM6 3h1v2H6z"/>',
  book: '<path d="M0 2h6v1h1v1h2V3h1V2h6v11h-6v1H9v1H7v-1H6v-1H0zm2 2v7h4v1h1V6H6V5H5V4zm12 0h-3v1h-1v1H9v6h1v-1h4z" fill-rule="evenodd"/>',
  audio:
    '<path d="M0 6h3V5h1V4h1V3h2v10H5v-1H4v-1H3v-1H0zM9 5h2v1h1v4h-1v1H9V9h1V7H9zm3-3h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z"/>',
  mute: '<path d="M0 6h3V5h1V4h1V3h2v10H5v-1H4v-1H3v-1H0zM9 5h2v1h1v1h1V6h1V5h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1H9v-2h1V9h1V8h-1V7H9z"/>',
  fullscreen: '<path d="M1 1h5v2H3v3H1zm9 0h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3z"/>',
  exit: '<path d="M1 4h3V1h2v5H1zm9-3h2v3h3v2h-5zm-9 9h5v5H4v-3H1zm9 0h5v2h-3v3h-2z"/>',
  pause: '<path d="M3 2h4v12H3zm6 0h4v12H9z"/>',
  close: '<path d="M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z"/>',
  heart:
    '<path fill="#6b193f" d="M1 4h1V3h5v1h2V3h5v1h1v1h1v4h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V5h1z"/><path fill="#ff3457" d="M1 4h1V3h4v1h1v1h2V4h1V3h4v1h1v4h-2v2h-2v2H9v1H7v-1H5v-2H3V8H1z"/><path fill="#ff9c99" d="M2 4h3v1H3v2H2zM10 4h3v1h-3z"/>',
  star: '<path fill="#ff9b19" d="M7 0h2v3h1v2h6v2h-1v1h-1v1h-1v1h-1v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1v-3H3V9H2V8H1V7H0V5h6V3h1z"/><path fill="#ffe63e" d="M7 1h2v3h1v2h5v1h-2v1h-1v1h-1v2h1v3h-1v-1H9v-1H7v1H5v1H4v-3h1V9H4V8H3V7H1V6h5V4h1z"/><path fill="#fffbd2" d="M7 3h1v3H7v1H4V6h2V5h1z"/>',
  bolt: '<path fill="#f79524" d="M8 0h5l-3 6h5L5 16l1-6H1z"/><path fill="#ffe455" d="M7 0h5L9 5h5L5 15l2-6H1z"/>',
  ball: '<path fill="#86c5ff" d="M5 1h6v1h2v2h1v2h1v5h-2v2h-2v2H5v-1H3v-2H2v-2H1V5h1V3h3z"/><path fill="white" d="M5 1h5v1h2v2h1v5h-2v2H9v1H4v-1H2V5h1V3h2z"/>',
  boot: '<path fill="#ff4f52" d="M1 1h8v8h5v2h1v4H1v-4H2z"/><path fill="#fff" d="M0 0h10v4H0zm0 13h16v2H0z"/><path fill="#ffcb32" d="M6 5h4v2H6zm0 3h4v2H6z"/>',
  mug: '<path fill="#f54e45" d="M1 5h11v1h4v6h-5v2H9v1H3v-1H1zm11 3v2h2V8z" fill-rule="evenodd"/><path fill="#fff" d="M1 5h11v1H1zm2-5h2v2h1v2H4V2H3zm5 1h2v3H8zM3 8h1v4H3z"/>',
}
paths.triple = ['0 8', '8 8', '4 0']
  .map((p) => '<g transform="translate(' + p + ') scale(.5)">' + paths.ball + '</g>')
  .join('')
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor">' +
  paths[name] +
  '</svg>'
