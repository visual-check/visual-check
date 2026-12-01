import { CommandBlock, CommandCopyButton } from '@visual-check/design-system/code-block'
import { PackageManagerTabs } from '@visual-check/design-system/package-manager-tabs'
import { ColourBar, RegistrationMark } from '@visual-check/design-system/print-marks'
import { textLink } from '@visual-check/design-system/text-link'
import { Band } from '@/landing/sections/band/band'

/**
 * The page's end, prototype F's last call: the heading, the init command in the reader's package manager beside a
 * button that copies it, what it needs with a link to the guide, and "OK to print" between the registration mark and
 * the colour bar, all centred. On phones the button wraps under the command.
 * @public
 */
export function LastCall() {
  return (
    <Band closing marks id="try-it" tone="page" title="Run it on the Storybook you have open.">
      <div className="mt-2 grid w-full grid-cols-1 justify-items-center gap-3">
        <PackageManagerTabs />
        <div className="flex w-full flex-wrap justify-center gap-3">
          <CommandBlock
            action="init"
            typeStyle="command-lg"
            className="w-full max-w-closing-command text-left md:w-auto md:min-w-closing-command md:flex-1"
          />
          <CommandCopyButton action="init" />
        </div>
      </div>
      <p className="max-w-measure text-muted type-small">
        You need Node 22.17 or later and, by default, Docker.{' '}
        <a href="/docs/getting-started" className={textLink}>
          Read the guide
        </a>
      </p>
      {/* The space keeps the words apart from the marks in the text, which screen readers skip as F's does. */}
      <p aria-hidden="true" className="inline-flex items-center gap-3 text-muted type-label">
        <RegistrationMark /> OK to print <ColourBar />
      </p>
    </Band>
  )
}
