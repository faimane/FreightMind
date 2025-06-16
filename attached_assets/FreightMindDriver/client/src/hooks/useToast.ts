import { useContext } from 'react';
import { useToast as useToastContext } from '../components/ui/Toast';

export function useToast() {
  return useToastContext();
}
