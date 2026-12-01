import { Fragment } from 'react'

const productName = 'visual-check'

/**
 * Text in which visual-check's name never breaks at its hyphen, as a line that wraps would otherwise break it.
 * @public
 */
export function ProductText({
  text,
}: {
  /**
   * The text.
   */
  text: string
}) {
  let start = 0

  return text.split(productName).map((part, index) => {
    const key = start

    start += part.length + productName.length

    return (
      <Fragment key={key}>
        {index === 0 ? null : <span className="whitespace-nowrap">{productName}</span>}
        {part}
      </Fragment>
    )
  })
}
