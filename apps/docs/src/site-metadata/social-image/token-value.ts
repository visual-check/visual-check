/**
 * Reads one colour token's value from `tokens.css`: the first declaration of the custom property, which is the light
 * theme's, without its note. For what can't use the stylesheet, such as the Open Graph image. Throws unless the value
 * is a hex colour.
 * @public
 */
export function tokenValue(css: string, name: string): string {
  // A token's name is letters, digits and hyphens, so it needs no escaping.
  const value = new RegExp(`(?:^|[\\s;{])${name}\\s*:\\s*([^;]+);`).exec(css)?.[1]?.trim()

  if (value === undefined) {
    throw new Error(`tokens.css has no ${name}`)
  }

  if (!/^#[0-9a-f]{3,8}$/i.test(value)) {
    throw new Error(`${name} is ${value}, not a hex colour`)
  }

  return value
}
