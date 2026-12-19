import { useCallback } from 'react';
import { useToast } from '../components/ui/Toast.jsx';

// One consistent "Coming soon" notice for any page that is not built yet.
export default function useComingSoon() {
  const { push } = useToast();
  return useCallback((label) => push('We are still building this part of the hub.', { tone: 'info', title: `${label}: coming soon` }), [push]);
}
