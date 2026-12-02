// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { closestToTarget } from './event-target'

describe('closestToTarget', () => {
  it('finds the matching element at or around the target', () => {
    document.body.innerHTML = '<button type="button" data-choice><span>Accept</span></button>'
    const button = document.querySelector('button')

    expect(closestToTarget(document.querySelector('span'), '[data-choice]')).toBe(button)
    expect(closestToTarget(button, '[data-choice]')).toBe(button)
  })

  it('finds nothing when nothing around the target matches, or the target is no element', () => {
    document.body.innerHTML = '<p>Text</p>'

    expect(closestToTarget(document.querySelector('p'), '[data-choice]')).toBeNull()
    expect(closestToTarget(window, '[data-choice]')).toBeNull()
    expect(closestToTarget(null, '[data-choice]')).toBeNull()
  })
})
