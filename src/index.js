// @rpx/hydrate
//
// Load a component's JavaScript only when it is needed, instead of on page load.
// Mark an element, and this loader runs its module when the trigger fires:
//
//   <div
//     data-rpx-load="visible"                 WHEN to load
//     data-rpx-module="/path/to/widget.js"    WHAT to load
//     data-rpx-media="(max-width: 768px)">    optional: only on matching screens
//   </div>
//
//   data-rpx-load:  load (default) | visible | idle | interaction
//
// The loaded module's default export is called with (element, event).

const TRIGGER_ATTRIBUTE = 'data-rpx-load'
const MODULE_ATTRIBUTE = 'data-rpx-module'
const MEDIA_ATTRIBUTE = 'data-rpx-media'

// --- WHEN to load: each trigger waits for its moment, then calls load() ---

function immediately (element, load) {
  load()
}

function whenVisible (element, load) {
  const watcher = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      watcher.disconnect()
      load()
    }
  })
  watcher.observe(element)
}

function whenIdle (element, load) {
  const runWhenIdle = window.requestIdleCallback || function (callback) {
    setTimeout(callback, 200)
  }
  runWhenIdle(load)
}

function whenInteractedWith (element, load) {
  const events = ['click', 'touchstart', 'focusin']
  function onFirstInteraction (event) {
    events.forEach(function (name) {
      element.removeEventListener(name, onFirstInteraction)
    })
    load(event)
  }
  events.forEach(function (name) {
    element.addEventListener(name, onFirstInteraction)
  })
}

const triggers = {
  load: immediately,
  visible: whenVisible,
  idle: whenIdle,
  interaction: whenInteractedWith
}

// --- WHAT to load: import the element's module and run its default export ---

async function loadModule (element, event) {
  const state = element.dataset.rpxState
  if (state === 'loading' || state === 'loaded') return

  const moduleUrl = element.getAttribute(MODULE_ATTRIBUTE)
  if (!moduleUrl) return

  element.dataset.rpxState = 'loading'
  try {
    const module = await import(/* @vite-ignore */ moduleUrl)
    element.dataset.rpxState = 'loaded'
    if (typeof module.default === 'function') {
      module.default(element, event)
    }
  } catch (error) {
    element.dataset.rpxState = 'error'
    console.warn('[rpx-hydrate] failed to load ' + moduleUrl, error)
  }
}

// --- Wire each element's WHEN to its WHAT ---

export function hydrate (root = document) {
  root.querySelectorAll(`[${TRIGGER_ATTRIBUTE}]`).forEach(setUpElement)
}

function setUpElement (element) {
  if (element.dataset.rpxState) return
  element.dataset.rpxState = 'waiting'

  const triggerName = element.getAttribute(TRIGGER_ATTRIBUTE) || 'load'
  const waitForTrigger = triggers[triggerName] || immediately

  const load = function (event) {
    loadModule(element, event)
  }

  const mediaQuery = element.getAttribute(MEDIA_ATTRIBUTE)
  if (mediaQuery) {
    onlyOnScreen(mediaQuery, function () {
      waitForTrigger(element, load)
    })
  } else {
    waitForTrigger(element, load)
  }
}

function onlyOnScreen (mediaQuery, proceed) {
  const screen = window.matchMedia(mediaQuery)
  if (screen.matches) {
    proceed()
    return
  }
  screen.addEventListener('change', function whenItMatches () {
    if (screen.matches) {
      screen.removeEventListener('change', whenItMatches)
      proceed()
    }
  })
}

// --- Start automatically when loaded as a browser / WordPress script ---

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      hydrate()
    })
  } else {
    hydrate()
  }
}
