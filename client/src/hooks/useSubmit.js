import { useState } from 'react';
import { getErrorMessage } from '../api/client';

// Shared form behaviour: collect the fields, block double clicks and show API errors
export default function useSubmit(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      await action(Object.fromEntries(new FormData(form)), form);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return { onSubmit, busy, error };
}
