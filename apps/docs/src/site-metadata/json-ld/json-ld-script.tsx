import { type JsonLdData, jsonLdScriptContent } from './json-ld'

/**
 * A page's JSON-LD block, rendered on the server. Put it anywhere in the page.
 * @public
 */
export function JsonLdScript({
  data,
}: {
  /**
   * The schema.org object, such as `softwareApplicationJsonLd()`.
   */
  data: JsonLdData
}) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: React would escape the JSON into entities, which a script doesn't decode. jsonLdScriptContent escapes every `<`.
      dangerouslySetInnerHTML={{ __html: jsonLdScriptContent(data) }}
    />
  )
}
