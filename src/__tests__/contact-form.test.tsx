import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ContactForm } from '../components/home/contact-form'

const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>

function fill(name: string, email: string, message: string) {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: name } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: message } })
}

describe('ContactForm', () => {
  beforeEach(() => mockFetch.mockReset())

  it('clears the server error alert when a later submit fails the field checks', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'The email service could not accept this message.' }) } as Response)
    render(<ContactForm email="me@example.com" classes={{}} />)
    fill('A', 'a@b.co', 'hi')
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('could not accept'))

    fill('', 'a@b.co', 'hi')
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() => expect(screen.getByText('Please enter your name.')).toBeTruthy())
    expect(screen.getByRole('alert').textContent).toBe('')
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})
