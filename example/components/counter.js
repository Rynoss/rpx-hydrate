// Runs when its section scrolls into view (data-rpx-load="visible").
// The default export receives the element it was loaded for.
export default function counter (element) {
  const output = element.querySelector('[data-count]')
  const target = Number(element.dataset.target || 1000)
  let current = 0
  const step = Math.max(1, Math.round(target / 60))

  const timer = setInterval(function () {
    current = Math.min(target, current + step)
    output.textContent = current.toLocaleString()
    if (current >= target) clearInterval(timer)
  }, 16)
}
