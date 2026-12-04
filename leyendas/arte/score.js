// key art only: one still
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const FORMAT = U.pickFormat('9:16'); const [W, H] = U.formatSize(FORMAT);
  const SCORE = { FPS: 30, FORMAT, W, H, SAFE: U.safeArea(W, H), WIDE: false, DURATION: 3, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
