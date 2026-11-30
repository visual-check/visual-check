import type { Metadata } from 'next'
import { Button } from '../design-system/button'

// It shows at any address that has no page, so it has no canonical address of its own.
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-container px-6 py-24 md:px-8">
      <h1 className="type-h2 md:type-h1">Page not found</h1>
      <p className="mt-4 text-muted type-body-lg">There is nothing at this address.</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Button asChild variant="primary">
          <a href="/">Home</a>
        </Button>
        <Button asChild variant="secondary">
          <a href="/docs">Docs</a>
        </Button>
      </div>
    </main>
  )
}
