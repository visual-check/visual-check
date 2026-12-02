import type { ReactNode } from 'react'
import { cn } from '../class-names/class-names'

/**
 * An icon's props.
 * @public
 */
export interface IconProps {
  /**
   * `default` is `size-icon`, for icons in buttons and text. `lg` is `size-icon-lg`, for icon buttons.
   */
  size?: 'default' | 'lg'
  /**
   * Extra classes, such as a transition.
   */
  className?: string
}

/**
 * The system's icon style (bundle.css › .vc-icon): an outline with a stroke width of 1.5, in `currentColor`, so it
 * follows the text colour. Decorative: the control around it carries the name.
 */
function Icon({
  viewBox,
  size = 'default',
  className,
  children,
}: IconProps & { viewBox: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('flex-none', size === 'lg' ? 'size-icon-lg' : 'size-icon', className)}
    >
      {children}
    </svg>
  )
}

/**
 * An arrow pointing forward, after the label of a link to another page.
 * @public
 */
export function ArrowIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </Icon>
  )
}

/**
 * Two overlapping sheets: copy.
 * @public
 */
export function CopyIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <rect x="5" y="5" width="8" height="8" rx="1.5" />
      <path d="M3 11V4a1 1 0 0 1 1-1h7" />
    </Icon>
  )
}

/**
 * A tick: done.
 * @public
 */
export function CheckIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <path d="M3 8.5l3.5 3.5L13 4.5" />
    </Icon>
  )
}

/**
 * GitHub's octocat, outlined like the other icons.
 * @public
 */
export function GitHubIcon({ size = 'lg', ...props }: IconProps) {
  return (
    <Icon viewBox="0 0 20 20" size={size} {...props}>
      <path d="M7 15.5c-3 1-3-1.5-4.5-2M12.5 17.5v-2.6a2.3 2.3 0 0 0-.6-1.7c2.1-.2 4.3-1 4.3-4.7a3.6 3.6 0 0 0-1-2.5 3.4 3.4 0 0 0 0-2.5s-.8-.2-2.6 1a9 9 0 0 0-4.7 0C6.1 3.3 5.3 3.5 5.3 3.5a3.4 3.4 0 0 0 0 2.5 3.6 3.6 0 0 0-1 2.5c0 3.7 2.2 4.5 4.3 4.7a2.3 2.3 0 0 0-.6 1.7v2.6" />
    </Icon>
  )
}

/**
 * A half-filled disc: light and dark, for the theme toggle.
 * @public
 */
export function ThemeIcon({ size = 'lg', ...props }: IconProps) {
  return (
    <Icon viewBox="0 0 20 20" size={size} {...props}>
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 3.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" />
    </Icon>
  )
}

/**
 * A filled triangle: play, or resume, a demo.
 * @public
 */
export function PlayIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
    </Icon>
  )
}

/**
 * Two bars: pause a demo.
 * @public
 */
export function PauseIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <path d="M5.5 3.5v9M10.5 3.5v9" />
    </Icon>
  )
}

/**
 * An arrow round a circle: replay a demo.
 * @public
 */
export function ReplayIcon(props: IconProps) {
  return (
    <Icon viewBox="0 0 16 16" {...props}>
      <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.5h2.5" />
    </Icon>
  )
}

/**
 * A cross: close a dialog.
 * @public
 */
export function CloseIcon({ size = 'lg', ...props }: IconProps) {
  return (
    <Icon viewBox="0 0 20 20" size={size} {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </Icon>
  )
}
