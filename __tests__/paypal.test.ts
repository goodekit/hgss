import { generateAccessToken, paypal } from 'lib/paypal'

jest.mock('hgss', () => ({
  GLOBAL: { PAYPAL: { PAYPAL_API_URL: 'https://paypal.test' }, PRICES: { CURRENCY: 'AUD' } }
}))

beforeEach(() => {
  jest.spyOn(global, 'fetch').mockImplementation(async url => {
    if (url === 'https://paypal.test/v1/oauth2/token') return Response.json({ access_token: 'test-token' })
    if (url === 'https://paypal.test/v2/checkout/orders') return Response.json({ id: 'test-order', status: 'CREATED' })
    throw new Error('Unexpected PayPal URL')
  })
})
afterEach(() => { jest.restoreAllMocks() })

/**
 * generate token
 */
test('generates access from paypal', async () => {
    const tokenResponse = await generateAccessToken()
    expect(typeof tokenResponse).toBe('string')
    expect(tokenResponse.length).toBeGreaterThan(0)
})

/**
 * create order
 */
test('creates a paypal order', async () => {
    await generateAccessToken()
    const PRICE         = 124.23
    const orderResponse = await paypal.createOrder(PRICE)
    expect(orderResponse).toHaveProperty('id')
    expect(orderResponse).toHaveProperty('status')
    expect(orderResponse.status).toBe('CREATED')
})

/**
 * capture payment  with mock order
 */
test('simulate capturing a payment from an order', async () => {
    const orderId = '123das'
    const _mockCapturePayment  = jest.spyOn(paypal, 'capturePayment').mockResolvedValue({status: 'COMPLETED'})
    const captureResponse = await paypal.capturePayment(orderId)
    expect(captureResponse).toHaveProperty('status', 'COMPLETED')
    _mockCapturePayment.mockRestore()
})