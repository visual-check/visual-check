import type { ImageBox, RemoteContentBox } from '../capture/capture-session.js'
import { docsUrlOf } from '../docs-site/docs-url.js'
import type { ImageRegion } from '../visual-diff/visual-diff.js'

/**
 * Names the hosts in order: `a.com`, `a.com and b.com`, or `a.com, b.com and c.com`.
 */
export function hostListOf(hosts: readonly string[]): string {
  const last = hosts.at(-1) ?? ''

  if (hosts.length <= 1) {
    return last
  }

  return `${hosts.slice(0, -1).join(', ')} and ${last}`
}

/**
 * Says what a snapshot differs only inside, and why a CDN can make it differ.
 */
function remoteContentCauseOf(hosts: readonly string[]): string {
  return (
    `Differs only inside remote content from ${hostListOf(hosts)}. ` +
    'A CDN can serve different bytes to different machines.'
  )
}

/**
 * Gives a host's mask, as the config writes it: `{ host: 'a.com' }`.
 */
function hostMaskOf(host: string): string {
  return `{ host: '${host}' }`
}

/**
 * The docs page about remote content.
 */
const remoteContentDocsUrl = docsUrlOf('remote-content')

/**
 * Says how to mask remote content from `hosts`, with the host masks in order and the docs page: `Mask it by host:
 * { host: 'a.com' }. See …`.
 */
export function hostMasksAdviceOf(hosts: readonly string[]): string {
  return `Mask it by host: ${hosts.map(hostMaskOf).join(', ')}. See ${remoteContentDocsUrl}`
}

/**
 * Gives the hint for a snapshot that differs only inside remote content from `hosts`, in one line, for the report and
 * `test`'s end block: the hosts, why a CDN can make it differ, the host masks in order and the docs page.
 */
export function remoteContentHintMessageOf(hosts: readonly string[]): string {
  return `${remoteContentCauseOf(hosts)} ${hostMasksAdviceOf(hosts)}`
}

/**
 * Gives the regions of a snapshot's boxes, such as its remote content's, in the boxes' order, each grown by `margin`
 * image pixels on every side, so a differing pixel on an anti-aliased edge counts as inside.
 */
export function regionsAround(boxes: readonly ImageBox[], margin: number): ImageRegion[] {
  return boxes.map(({ x, y, width, height }) => ({
    x: x - margin,
    y: y - margin,
    width: width + 2 * margin,
    height: height + 2 * margin,
  }))
}

/**
 * Gives the hosts of the remote content boxes at `regionsHit`, the indexes a visual diff gives of the regions around
 * `boxes` that hold a differing pixel, each host once, in the order of the boxes hit.
 */
export function hostsHitOf(boxes: readonly RemoteContentBox[], regionsHit: readonly number[]): string[] {
  return [...new Set(regionsHit.flatMap((index) => boxes[index]?.host ?? []))]
}
