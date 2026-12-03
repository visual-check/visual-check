export default {
  title: 'Heading',
}

export const Default = {
  render: () => {
    const heading = document.createElement('h1')

    heading.textContent = 'Heading'

    return heading
  },
}
