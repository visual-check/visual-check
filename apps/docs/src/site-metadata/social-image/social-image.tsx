import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { siteUrl } from '@/site-metadata/site/site'
import { tokenValue } from './token-value'

/**
 * Resolves a file the design system's package `exports`. The build runs in apps/docs, so the resolution starts from
 * its package.json. It starts from the working directory rather than `import.meta.url` so Turbopack (Next 16.4)
 * doesn't trace the file into the build: it can't resolve `new URL('./tokens.css', import.meta.url)` in the package.
 */
function designSystemFile(specifier: string): string {
  return createRequire(join(process.cwd(), 'package.json')).resolve(specifier)
}

/**
 * The Open Graph image's size, the one every platform crops least.
 * @public
 */
export const socialImageSize = { width: 1200, height: 630 }

/**
 * Draws the image that links to the site show: the dark logo and the tagline on ink, with the two plates out of
 * register. Runs once, at build. Satori can't read the woff2 fonts, so the text is in its default face.
 * @public
 */
export async function socialImage(): Promise<ImageResponse> {
  const [tokens, logo] = await Promise.all([
    readFile(designSystemFile('@visual-check/design-system/styles/tokens.css'), 'utf8'),
    readFile(designSystemFile('@visual-check/design-system/logo/logo-horizontal-dark.svg'), 'base64'),
  ])
  const ink = tokenValue(tokens, '--brand-ink')
  const paper = tokenValue(tokens, '--brand-paper')
  const cyan = tokenValue(tokens, '--brand-cyan')
  const magenta = tokenValue(tokens, '--brand-magenta')

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 88,
        backgroundColor: ink,
        color: paper,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: Satori draws plain elements only. */}
      <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={421} height={72} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', position: 'relative', width: 128, height: 16, marginBottom: 40 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 120, height: 8, backgroundColor: cyan }} />
          <div style={{ position: 'absolute', left: 8, top: 8, width: 120, height: 8, backgroundColor: magenta }} />
        </div>
        {/* Lines set by hand: the default face draws a wide gap between "regression" and "testing" on one line. */}
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 76, lineHeight: 1.1 }}>
          <div>Visual regression</div>
          <div>testing for Storybook</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 32, color: cyan }}>{new URL(siteUrl).host}</div>
      </div>
    </div>,
    socialImageSize,
  )
}
