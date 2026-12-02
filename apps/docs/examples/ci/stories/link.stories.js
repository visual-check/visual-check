export default {
  title: 'Link',
}

export const Default = {
  render: () => {
    const link = document.createElement('a')

    link.href = '#'
    link.textContent = 'Link'

    return link
  },
}
