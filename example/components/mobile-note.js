// Runs only on narrow screens, because its section has
// data-rpx-media="(max-width: 768px)". On a wide screen this file is never
// fetched at all.
export default function mobileNote (element) {
  element.querySelector('[data-note]').textContent =
    'Narrow screen: this module loaded on demand.'
}
