import { cn } from '@visual-check/design-system/class-names'
import styles from './order-summary.module.css'

/**
 * An order summary capture's props.
 * @public
 */
export interface OrderSummaryProps {
  /**
   * Shows only the pixels that differ between the baseline and the snapshot, in the visual diff's magenta.
   */
  diff?: boolean
  /**
   * The story as the baseline holds it, or as the snapshot caught it after the change: a firmer card outline and a
   * wider pay button.
   */
  version: 'baseline' | 'snapshot'
  /**
   * Extra classes, such as the canvas's, which draws the story without the capture's margin.
   */
  className?: string | undefined
}

/**
 * The basket's lines, then its sums: a label and an amount each.
 */
const items = [
  { label: 'Linen shirt, sand, M', amount: '£48.00' },
  { label: 'Canvas tote', amount: '£22.00' },
  { label: 'Wool socks, two pairs', amount: '£14.00' },
]

const sums = [
  { label: 'Subtotal', amount: '£84.00' },
  { label: 'Delivery, 2–3 working days', amount: '£4.95' },
]

/**
 * A row's label and amount.
 */
interface AmountProps {
  /**
   * What the amount is for.
   */
  label: string
  /**
   * The price.
   */
  amount: string
}

/**
 * A label and its amount, apart at the ends of a row. The space keeps the words apart in the text.
 */
function Amount({ label, amount }: AmountProps) {
  return (
    <>
      <span>{label}</span> <span>{amount}</span>
    </>
  )
}

/**
 * The Storybook scene's story, prototype F's (f.html › .d-sb): someone's checkout card, `checkout-ordersummary--default`.
 * It is the user's app, so it keeps its own colours in both site themes, and it is laid out in units of its capture
 * (1em is 16 capture pixels), so it scales with the frame it sits in like the image it stands for: the frame sets its
 * font size. Decorative: the addon's rows say what changed.
 * @public
 */
export function OrderSummary({ diff, version, className }: OrderSummaryProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(styles.story, version === 'snapshot' && styles.snapshot, diff && styles.diff, className)}
    >
      <div className={styles.card}>
        <div className={styles.head}>
          <span className={styles.title}>Order summary</span> <span className={styles.count}>3 items</span>
        </div>
        <ul className={styles.items}>
          {items.map((item) => (
            <li key={item.label}>
              <Amount {...item} />
            </li>
          ))}
        </ul>
        <span className={styles.sums}>
          {sums.map((sum) => (
            <span key={sum.label}>
              <Amount {...sum} />
            </span>
          ))}
          <span className={styles.total}>
            <Amount label="Total" amount="£88.95" />
          </span>
        </span>
        <div className={styles.actions}>
          <span className={styles.pay}>Pay £88.95</span> <span className={styles.edit}>Edit basket</span>
        </div>
        <p className={styles.note}>Free returns within 30 days.</p>
      </div>
    </div>
  )
}
