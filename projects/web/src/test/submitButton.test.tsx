import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SubmitButton } from '@/components/ui/submit-button';

describe('SubmitButton', () => {
  it('stays focusable when disabled instead of using the native attribute', () => {
    render(<SubmitButton disabled>Speichern</SubmitButton>);
    const button = screen.getByRole('button', { name: 'Speichern' });

    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');

    button.focus();
    expect(button).toHaveFocus();
  });

  it('blocks clicks and form submission while disabled', () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <SubmitButton type="submit" disabled onClick={onClick}>
          Absenden
        </SubmitButton>
      </form>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Absenden' }));

    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onClick and submits the form when enabled', () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <SubmitButton type="submit" onClick={onClick}>
          Absenden
        </SubmitButton>
      </form>,
    );

    const button = screen.getByRole('button', { name: 'Absenden' });
    expect(button).not.toHaveAttribute('aria-disabled');

    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('is natively disabled while loading to prevent double submission', () => {
    render(<SubmitButton loading>Lädt</SubmitButton>);
    const button = screen.getByRole('button');

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });
});
