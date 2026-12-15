import { onRequestPost } from '../../functions/api/contact'
import { webcrypto } from 'crypto'
import { TextEncoder } from 'util'

// The Pages Function runs on Workers, which has crypto.subtle. jsdom has neither it nor TextEncoder, so use Node's.
Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true })
Object.assign(globalThis, { TextEncoder })

// The contact endpoint is a Cloudflare Pages Function that calls the Resend REST API with fetch.
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>

const env = {
  RESEND_API_KEY: 'test-api-key',
  CONTACT_TO_EMAIL: 'owner@example.com',
  CONTACT_FROM_EMAIL: 'noreply@example.com',
  CONTACT_FROM_NAME: 'Test Portfolio',
}

type Env = typeof env & { TURNSTILE_SECRET_KEY?: string }

// A small stand-in for Request: only the parts the function reads.
const request = (raw: string, headers: Record<string, string> = {}) => {
  const all: Record<string, string> = { 'content-type': 'application/json', origin: 'https://humzamalak.dev' }
  for (const [key, value] of Object.entries(headers)) all[key.toLowerCase()] = value
  return { headers: { get: (key: string) => all[key.toLowerCase()] ?? null }, text: async () => raw } as unknown as Request
}

const post = (body: unknown, overrides: Partial<Env> = {}, headers: Record<string, string> = {}) =>
  onRequestPost({ request: request(JSON.stringify(body), headers), env: { ...env, ...overrides } })

const valid = { name: 'John Doe', email: 'john@example.com', message: 'Test message' }

describe('POST /api/contact (Pages Function)', () => {
  beforeEach(() => mockFetch.mockReset())

  it('returns 400 when a required field is missing', async () => {
    const response = await post({ name: 'John Doe' })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('Name, email, and message are required.')
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('returns 400 for an invalid email address', async () => {
    const response = await post({ ...valid, email: 'invalid-email' })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('Please enter a valid email address.')
  })

  it('refuses an email address that could add a second recipient', async () => {
    const response = await post({ ...valid, email: '"a,b"@example.com' })
    expect(response.status).toBe(400)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('returns 400 when the message is too long', async () => {
    const response = await post({ ...valid, message: 'x'.repeat(5001) })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('The message is too long.')
  })

  it('returns 400 when the body is not valid JSON', async () => {
    const response = await onRequestPost({ request: request('{bad json'), env })
    expect(response.status).toBe(400)
  })

  it('returns 400 when a field is not a string', async () => {
    const response = await post({ ...valid, name: { a: 1 } })
    expect(response.status).toBe(400)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('returns 413 for a body over 16 KB', async () => {
    const response = await onRequestPost({ request: request('x'.repeat(17 * 1024)), env })
    expect(response.status).toBe(413)
  })

  it('returns 413 when Content-Length says the body is over 16 KB', async () => {
    const response = await post(valid, {}, { 'content-length': String(1024 * 1024) })
    expect(response.status).toBe(413)
  })

  it('returns 403 for a post from another site', async () => {
    const response = await post(valid, {}, { origin: 'https://evil.example' })
    expect(response.status).toBe(403)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('accepts a post from a Cloudflare preview URL', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true } as Response)
    const response = await post(valid, {}, { origin: 'https://abc123.humza-portfolio.pages.dev' })
    expect(response.status).toBe(200)
  })

  it('returns 415 for a text/plain body (the type a cross-site HTML form can send)', async () => {
    const response = await post(valid, {}, { 'content-type': 'text/plain' })
    expect(response.status).toBe(415)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('returns success but sends nothing when the honeypot field is filled', async () => {
    const response = await post({ ...valid, company: 'Spam Inc' })
    expect(response.status).toBe(200)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('returns 503 when RESEND_API_KEY is not set', async () => {
    const response = await post(valid, { RESEND_API_KEY: '' })
    expect(response.status).toBe(503)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('sends the email through Resend and returns 200', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true } as Response)

    const response = await post(valid)

    expect(response.status).toBe(200)
    expect((await response.json()).message).toBe('Contact form submitted successfully.')
    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer test-api-key')
    const sent = JSON.parse(init?.body as string)
    expect(sent).toMatchObject({
      from: 'Test Portfolio <noreply@example.com>',
      to: ['owner@example.com'],
      reply_to: 'john@example.com',
      subject: 'New portfolio enquiry from John Doe',
    })
    expect(sent.text).toContain('Test message')
  })

  it('removes line breaks from the name before it goes in the subject', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true } as Response)
    await post({ ...valid, name: 'John\r\nBcc: x@example.com' })
    const sent = JSON.parse(mockFetch.mock.calls[0][1]?.body as string)
    expect(sent.subject).not.toMatch(/[\r\n]/)
  })

  it('returns 502 when Resend rejects the message', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false } as Response)
    const response = await post(valid)
    expect(response.status).toBe(502)
  })

  it('returns 502 when Resend cannot be reached', async () => {
    mockFetch.mockRejectedValueOnce(new Error('network'))
    const response = await post(valid)
    expect(response.status).toBe(502)
  })

  it('does not send CORS headers, so other sites cannot post to the form', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true } as Response)
    const response = await post(valid)
    expect(response.headers.get('Access-Control-Allow-Origin') ?? null).toBeNull()
  })

  it('sends the same Idempotency-Key for the same message, so a retry does not send it twice', async () => {
    mockFetch.mockResolvedValue({ ok: true } as Response)
    await post(valid)
    await post(valid)
    await post({ ...valid, message: 'Another message' })
    const keys = mockFetch.mock.calls.map(([, init]) => (init?.headers as Record<string, string>)['Idempotency-Key'])
    expect(keys[0]).toMatch(/^contact-[0-9a-f]{64}$/)
    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('returns 400 when the name is too long', async () => {
    const response = await post({ ...valid, name: 'x'.repeat(201) })
    expect(response.status).toBe(400)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  describe('with Turnstile on', () => {
    const on = { TURNSTILE_SECRET_KEY: 'secret' }

    it('returns 403 and sends nothing when the token is missing', async () => {
      const response = await post(valid, on)
      expect(response.status).toBe(403)
      expect(mockFetch).not.toHaveBeenCalled()
    })

    it('returns 403 when Cloudflare rejects the token', async () => {
      mockFetch.mockResolvedValueOnce({ json: async () => ({ success: false }) } as Response)
      const response = await post({ ...valid, turnstileToken: 'bad' }, on)
      expect(response.status).toBe(403)
      expect(mockFetch).toHaveBeenCalledTimes(1)
    })

    it('sends the email when the token is valid', async () => {
      mockFetch
        .mockResolvedValueOnce({ json: async () => ({ success: true }) } as Response)
        .mockResolvedValueOnce({ ok: true } as Response)
      const response = await post({ ...valid, turnstileToken: 'good' }, on, { 'cf-connecting-ip': '203.0.113.9' })
      expect(response.status).toBe(200)
      expect(mockFetch.mock.calls[0][0]).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
      expect(mockFetch.mock.calls[1][0]).toBe('https://api.resend.com/emails')
    })
  })
})
