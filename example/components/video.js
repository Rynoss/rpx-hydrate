// Runs on the first click / tap (data-rpx-load="interaction"). The heavy
// YouTube embed is only added when the user actually wants to watch.
export default function video (element) {
  const videoId = element.dataset.youtube || 'dQw4w9WgXcQ'
  element.innerHTML =
    '<iframe width="100%" height="100%"' +
    ' src="https://www.youtube.com/embed/' + videoId + '?autoplay=1"' +
    ' title="YouTube video" frameborder="0"' +
    ' allow="autoplay; encrypted-media" allowfullscreen></iframe>'
}
