/** @jest-environment jsdom */
import { render } from '@testing-library/react'
import ProductRating from 'component/module/product/product-rating'
import { formatCurrency, formatDateTime } from 'lib/util/formatter'
import { GLOBAL } from 'hgss'

const { renderToString } = require('react-dom/server.node') as typeof import('react-dom/server')

test('ratings hydrate in light mode with shop formatting', () => {
  const container = document.createElement('div')
  const price = formatCurrency(1234.5)
  expect(price).toBe(new Intl.NumberFormat(GLOBAL.LOCALE.LANG_CODE, {
    style: 'currency', currency: GLOBAL.PRICES.CURRENCY
  }).format(1234.5))
  const instant = new Date('2026-12-31T23:30:00Z')
  const date = formatDateTime(instant).dateTime
  expect(date).toBe(instant.toLocaleString(GLOBAL.LOCALE.LANG_CODE, {
    timeZone: GLOBAL.LOCALE.TIME_ZONE, year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: 'numeric', hour12: true
  }))
  const view = <ProductRating value={3.5} caption={price} />
  container.innerHTML = renderToString(view)
  const original = container.firstChild
  document.documentElement.classList.add('light')
  const errors = jest.spyOn(console, 'error')
  const recover = jest.fn()
  try {
    const root = render(view, { container, hydrate: true, onRecoverableError: recover })
    expect(container.firstChild).toBe(original)
    expect(container.querySelector('svg')?.getAttribute('stroke')).toBe('currentColor')
    expect(recover).not.toHaveBeenCalled()
    expect(errors).not.toHaveBeenCalled()
    root.unmount()
  } finally {
    errors.mockRestore()
    document.documentElement.classList.remove('light')
  }
})
