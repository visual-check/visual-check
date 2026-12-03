/**
 * Puts the table of contents' two plates at the current heading's link, through the track that holds the list and the
 * plates: `--plate-top` and `--plate-height` say where, `data-current` shows them. The first placement turns the
 * plates' slide on (`data-placed`) only after they sit there, so they never slide in from the top. Each later change of
 * link restarts their sideways jitter (`data-jitter`); the same link again, after a resize or a font loading, only moves
 * them with it. `null` hides them.
 * @public
 */
export function placePlates(track: HTMLElement, link: HTMLElement | null): void {
  if (link === null) {
    track.removeAttribute('data-current')

    return
  }

  track.style.setProperty('--plate-top', `${link.offsetTop}px`)
  track.style.setProperty('--plate-height', `${link.offsetHeight}px`)
  track.setAttribute('data-current', '')

  if (!track.hasAttribute('data-placed')) {
    settle(track)
  } else if (track.dataset.heading !== link.getAttribute('href')) {
    jitter(track)
  }

  track.dataset.heading = link.getAttribute('href') ?? ''
}

/**
 * Lets the plates take their first place at once, then turns their slide on.
 */
function settle(track: HTMLElement) {
  // Reading a size applies the styles so far, without transitions; the slide turns on after it.
  void track.offsetWidth
  track.setAttribute('data-placed', '')
}

/**
 * Restarts the plates' sideways jitter: an animation runs again only after its rule has stopped applying once.
 */
function jitter(track: HTMLElement) {
  track.removeAttribute('data-jitter')
  void track.offsetWidth
  track.setAttribute('data-jitter', '')
}
