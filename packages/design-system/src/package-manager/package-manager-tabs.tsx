'use client'

import { useId, useSyncExternalStore } from 'react'
import { choosePackageManager, type PackageManager, packageManagerFrom, packageManagers } from './package-manager'

/**
 * Calls back whenever `<html data-pm>` changes, so every picker on the page follows a choice made in any of them.
 */
function subscribeToChoice(onChange: () => void) {
  const observer = new MutationObserver(onChange)

  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-pm'] })

  return () => observer.disconnect()
}

const readChoice = () => packageManagerFrom(document.documentElement.getAttribute('data-pm'))

// The server can't know the reader's choice; the picker shows only once the page has hydrated.
const serverChoice = (): PackageManager => 'npm'

const subscribeToNothing = () => () => {}

/**
 * The package-manager picker's props.
 */
interface PackageManagerTabsProps {
  /**
   * Extra classes, such as a margin.
   */
  className?: string
}

/**
 * The package-manager picker: a radio group of npm, pnpm, yarn and bun that looks like a row of tabs. Choosing one sets
 * `<html data-pm>`, which design-system.css follows to show that form of every command on the page at once, and keeps
 * it in storage, which the head script reads on the next visit. The radios are native, so the arrows move the choice
 * and only the chosen one is in the tab order. It stays hidden, in place, until the page hydrates: before that it would
 * look operable and do nothing.
 * @public
 */
export function PackageManagerTabs({ className }: PackageManagerTabsProps) {
  const chosen = useSyncExternalStore(subscribeToChoice, readChoice, serverChoice)
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-label="Package manager"
      className={`inline-flex flex-wrap gap-1 ${hydrated ? '' : 'invisible'} ${className ?? ''}`}
    >
      {packageManagers.map((packageManager) => (
        <label
          key={packageManager}
          className="inline-flex h-control-sm cursor-pointer items-center rounded-md border border-transparent px-3 text-muted type-label transition-fade hover-state:text-primary has-checked:border-strong has-checked:bg-raised has-checked:text-primary has-focus-visible:outline-2 has-focus-visible:outline-focus has-focus-visible:outline-offset-2"
        >
          <input
            type="radio"
            name={name}
            value={packageManager}
            checked={packageManager === chosen}
            onChange={() => choosePackageManager(packageManager, document.documentElement, () => localStorage)}
            className="sr-only"
          />
          {packageManager}
        </label>
      ))}
    </div>
  )
}
