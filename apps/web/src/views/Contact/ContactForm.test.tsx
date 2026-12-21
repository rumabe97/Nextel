/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react';

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDictionary } from 'i18n/getDictionary';

import userEvent from '@testing-library/user-event';

import { ContactForm } from './ContactForm';

import type { ContactFormState } from './_actions/submitContact';

// The form's own behaviour: what it shows for each answer the server action gives. The action
// itself is proven in _actions/submitContact.test.ts; here it is a double, so these specs say
// nothing about validation rules and can never reach the mail provider.
const mocks = vi.hoisted(() => ({
  action: vi.fn<(locale: string, previous: ContactFormState, data: FormData) => Promise<ContactFormState>>(),
  toastSuccess: vi.fn()
}));

vi.mock('./_actions/submitContact', () => ({ submitContactAction: mocks.action }));
vi.mock('ui/components/Toaster', () => ({ toast: { success: mocks.toastSuccess } }));

const copy = getDictionary('en').contact.form;

function renderForm() {
  return render(<ContactForm copy={copy} locale="en" privacy={{ href: '/en/privacy-policy', label: 'Privacy policy' }} />);
}

async function fillAndSend(fields: { email?: string; message?: string; name?: string } = {}) {
  const user = userEvent.setup();

  await user.type(screen.getByRole('textbox', { name: copy.name }), fields.name ?? 'Ada Lovelace');
  await user.type(screen.getByRole('textbox', { name: copy.email }), fields.email ?? 'ada@example.com');
  await user.type(screen.getByRole('textbox', { name: copy.message }), fields.message ?? 'A rooftop for a new site.');
  await user.click(screen.getByRole('button', { name: copy.submit }));

  return user;
}

describe('ContactForm', () => {
  beforeEach(() => {
    mocks.action.mockReset();
    mocks.toastSuccess.mockReset();
  });

  it('labels every field, marks the required ones for the browser, and links the privacy policy', () => {
    renderForm();

    expect(screen.getByRole('textbox', { name: copy.name })).toBeRequired();
    expect(screen.getByRole('textbox', { name: copy.email })).toHaveAttribute('type', 'email');
    expect(screen.getByRole('textbox', { name: copy.email })).toBeRequired();
    expect(screen.getByRole('textbox', { name: copy.phone })).not.toBeRequired();
    expect(screen.getByRole('textbox', { name: copy.message })).toBeRequired();
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/en/privacy-policy');
  });

  it('sends in the visitor’s language', async () => {
    mocks.action.mockResolvedValue({ success: true });
    renderForm();

    await fillAndSend();

    expect(mocks.action).toHaveBeenCalledTimes(1);
    expect(mocks.action.mock.calls[0]?.[0]).toBe('en');
    expect(mocks.action.mock.calls[0]?.[2].get('name')).toBe('Ada Lovelace');
  });

  it('ties each field error to its field, so a screen reader reads it with the field, and keeps what was typed', async () => {
    mocks.action.mockResolvedValue({
      errors: { email: 'Enter a valid email address.' },
      values: { email: 'ada@example', message: 'A rooftop for a new site.', name: 'Ada Lovelace' }
    });
    renderForm();

    await fillAndSend({ email: 'ada@example' });

    const email = await screen.findByRole('textbox', { name: copy.email });
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    expect(email).toHaveValue('ada@example');
    expect(screen.getByRole('textbox', { name: copy.name })).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('textbox', { name: copy.name })).toHaveValue('Ada Lovelace');
  });

  it('ties a message error to the message box', async () => {
    mocks.action.mockResolvedValue({ errors: { message: 'Tell us a little more.' }, values: { message: 'short' } });
    renderForm();

    await fillAndSend();

    const message = await screen.findByRole('textbox', { name: copy.message });
    expect(message).toHaveAttribute('aria-invalid', 'true');
    expect(message).toHaveAccessibleDescription('Tell us a little more.');
  });

  it('announces a form-level failure in an alert', async () => {
    mocks.action.mockResolvedValue({ errors: { _form: 'We could not send it. Write to inbox@example.com.' } });
    renderForm();

    await fillAndSend();

    expect(await screen.findByRole('alert')).toHaveTextContent('inbox@example.com');
  });

  it('on success, says so where the form is, raises the toast once and empties the fields', async () => {
    mocks.action.mockResolvedValue({ success: true });
    renderForm();

    await fillAndSend();

    expect(await screen.findByText(copy.success)).toBeInTheDocument();
    expect(mocks.toastSuccess).toHaveBeenCalledTimes(1);
    expect(mocks.toastSuccess).toHaveBeenCalledWith(copy.success);
    expect(screen.getByRole('textbox', { name: copy.name })).toHaveValue('');
  });

  it('disables only the submit button while sending, and says it is sending', async () => {
    let finish: (state: ContactFormState) => void = () => undefined;
    mocks.action.mockImplementation(() => new Promise(resolve => (finish = resolve)));
    renderForm();

    await fillAndSend();

    const button = await screen.findByRole('button', { name: copy.sending });
    expect(button).toBeDisabled();
    expect(screen.getByRole('textbox', { name: copy.name })).toBeEnabled();

    finish({ success: true });
    expect(await screen.findByRole('button', { name: copy.submit })).toBeEnabled();
  });
});
