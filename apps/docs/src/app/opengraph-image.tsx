import { siteTitle } from '@/site-metadata/site/site'
import { socialImage, socialImageSize } from '@/site-metadata/social-image/social-image'

// Next also gives this image to the Twitter card.
export const alt = siteTitle
export const size = socialImageSize
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return socialImage()
}
