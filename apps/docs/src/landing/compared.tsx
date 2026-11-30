import { cn } from '../design-system/class-names'
import { Band } from './band'

const alternatives = [
  {
    today: 'A hosted service',
    catch: 'Bills per snapshot. Your images on their servers.',
    visualCheck: 'Runs in your CI. Baselines are PNGs in your repo.',
  },
  {
    today: 'Playwright screenshots',
    catch: 'Mac baselines fail in Linux CI.',
    visualCheck: 'Same pixels everywhere.',
  },
  {
    today: 'Your own scripts',
    catch: 'Hundreds of lines to maintain.',
    visualCheck: 'One config file.',
  },
]

const headCell = 'pr-4 pb-3 text-muted type-label last:pr-0 md:pr-8'
const bodyCell = 'border-subtle border-t py-4 pr-4 align-top last:pr-0 md:py-6 md:pr-8'

/**
 * What teams use today, where it hurts, and what visual-check does instead. A table, which wraps its text on phones
 * rather than scrolling.
 * @public
 */
export function Compared() {
  return (
    <Band id="compared" tone="surface" title="What teams use today">
      <table aria-labelledby="compared-title" className="w-full text-left type-small md:type-body-lg">
        <thead>
          <tr>
            <th scope="col" className={headCell}>
              Today
            </th>
            <th scope="col" className={headCell}>
              Problem
            </th>
            <th scope="col" className={headCell}>
              visual-check
            </th>
          </tr>
        </thead>
        <tbody>
          {alternatives.map((alternative) => (
            <tr key={alternative.today}>
              <th scope="row" className={cn(bodyCell, 'font-bold')}>
                {alternative.today}
              </th>
              <td className={cn(bodyCell, 'text-muted')}>{alternative.catch}</td>
              <td className={bodyCell}>{alternative.visualCheck}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Band>
  )
}
