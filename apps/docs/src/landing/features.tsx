import { Band } from './band'

const features = [
  {
    title: 'Same pixels everywhere',
    text: "The browser runs in visual-check's own Docker image. A baseline from your Mac passes in Linux CI.",
  },
  {
    title: 'Fast',
    text: '108 snapshots in 10.8s on a GitHub runner. Locally, it runs only the stories your change can reach.',
  },
  {
    title: 'Steady',
    text: 'Snapshots wait for fonts and images, and catch animations at their end. A snapshot that passes on a retry never fails the run.',
  },
  {
    title: 'In your repo',
    text: 'Baselines are PNG files in your repo. No service, no account.',
  },
]

/**
 * Why its results can be trusted: four facts.
 * @public
 */
export function Features() {
  return (
    <Band id="why" tone="surface" title="Why it holds up">
      <ul className="grid gap-8 md:grid-cols-2 md:gap-x-12">
        {features.map((feature) => (
          <li key={feature.title} className="border-subtle border-t pt-6">
            <h3 className="type-h3">{feature.title}</h3>
            <p className="mt-2 text-muted type-body-lg">{feature.text}</p>
          </li>
        ))}
      </ul>
    </Band>
  )
}
