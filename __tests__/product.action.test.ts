import { createProduct, getAllProducts } from 'lib/action/product.action'
import { auth } from 'auth'
import { prisma } from 'db'
import { cache } from 'lib/cache'
import { Redis } from '@upstash/redis'

jest.mock('auth', () => ({ auth: jest.fn() }))
jest.mock('db', () => ({ prisma: { product: { create: jest.fn(), findMany: jest.fn(), count: jest.fn() } } }))
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }))
jest.mock('@upstash/redis', () => ({ Redis: jest.fn() }))

const product = {
  name: 'Test wheel', slug: 'test-wheel', category: 'Wheels', brand: 'Test',
  description: 'Sample wheel', price: '100.50', stock: 2, images: ['wheel.jpg'],
  isFeatured: false, banner: null, model: null, specifications: [], __submitted: false
}

beforeEach(() => {
  process.env.UPSTASH_REDIS_REST_URL = 'https://redis.test'
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test'
  ;(auth as jest.Mock).mockResolvedValue({ user: { role: 'admin' } })
})

test('uses decoded Redis values without fetching again', async () => {
  const fetcher = jest.fn()
  ;(Redis as unknown as jest.Mock).mockImplementation(() => ({ get: async () => product }))
  expect(await cache({ key: 'wheel', fetcher })).toEqual(product)
  expect(fetcher).not.toHaveBeenCalled()
})

test('rejects non-admin writes and invalid inventory', async () => {
  ;(auth as jest.Mock).mockResolvedValueOnce(null)
  expect((await createProduct(product)).success).toBe(false)
  expect((await createProduct({ ...product, stock: -1 })).success).toBe(false)
  expect((await createProduct({ ...product, price: '12.345' })).success).toBe(false)
  expect(prisma.product.create).not.toHaveBeenCalled()
})

test('counts only matching products', async () => {
  ;(prisma.product.findMany as jest.Mock).mockResolvedValue([])
  ;(prisma.product.count as jest.Mock).mockResolvedValue(0)
  await getAllProducts({ page: 1, query: '', category: 'Wheels' })
  expect(prisma.product.count).toHaveBeenCalledWith({ where: { category: 'Wheels' } })
})

test('a Redis outage after insert still reports a single successful save', async () => {
  const del = jest.fn().mockRejectedValue(new Error('offline'))
  ;(Redis as unknown as jest.Mock).mockImplementation(() => ({ del }))
  ;(prisma.product.create as jest.Mock).mockResolvedValue({ ...product, id: '1' })
  expect((await createProduct(product)).success).toBe(true)
  expect(del).toHaveBeenCalled()
  expect(prisma.product.create).toHaveBeenCalledTimes(1)
  expect(await cache({ key: 'wheel', fetcher: async () => product })).toEqual(product)
})
