/**
 * Test file for DeliveryScanner component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DeliveryScanner } from './DeliveryScanner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as qrScanner from 'html5-qrcode';

// Mock dependencies
vi.mock('html5-qrcode', () => {
  return {
    Html5QrcodeScanner: vi.fn(() => ({
      render: vi.fn((onSuccess, onError) => {
        // Store the callback so we can trigger it in tests
        (window as any).mockQrScanSuccess = onSuccess;
        (window as any).mockQrScanError = onError;
      }),
      clear: vi.fn()
    }))
  };
});

vi.mock('@/hooks/use-passive-location', () => ({
  usePassiveLocation: () => ({
    updateLocationNow: vi.fn().mockResolvedValue({
      coords: {
        latitude: 37.7749,
        longitude: -122.4194,
        accuracy: 10
      },
      timestamp: Date.now(),
      accuracy: 'high'
    })
  })
}));

vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual('@tanstack/react-query');
  return {
    ...actual,
    useMutation: vi.fn().mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isSuccess: false,
      isError: false,
      error: null
    })
  };
});

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

vi.mock('@/lib/language-context', () => ({
  useTranslation: () => ({
    t: (key: string) => key // Return the key as the translation
  })
}));

describe('DeliveryScanner', () => {
  let queryClient: QueryClient;
  
  beforeEach(() => {
    queryClient = new QueryClient();
    // Reset mock states
    vi.clearAllMocks();
  });
  
  afterEach(() => {
    queryClient.clear();
  });
  
  it('renders the scanner component', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    expect(screen.getByText('driver.delivery_confirmation')).toBeInTheDocument();
    expect(screen.getByText('driver.scan_qr_code')).toBeInTheDocument();
  });
  
  it('handles successful QR code scan', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    // Simulate QR code scan success
    (window as any).mockQrScanSuccess('shipment-123');
    
    await waitFor(() => {
      expect(screen.getByText('driver.qr_code_scanned')).toBeInTheDocument();
    });
  });
  
  it('shows delivery notes textarea after successful scan', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    // Simulate QR code scan success
    (window as any).mockQrScanSuccess('shipment-123');
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('driver.delivery_notes_placeholder')).toBeInTheDocument();
    });
  });
  
  it('handles delivery confirmation button click', async () => {
    const useMutationMock = vi.spyOn(require('@tanstack/react-query'), 'useMutation');
    const mutateMock = vi.fn();
    
    useMutationMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isSuccess: false,
      isError: false,
      error: null
    });
    
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    // Simulate QR code scan success
    (window as any).mockQrScanSuccess('shipment-123');
    
    await waitFor(() => {
      expect(screen.getByText('driver.confirm_delivery')).toBeInTheDocument();
    });
    
    // Add delivery notes
    const notesInput = screen.getByPlaceholderText('driver.delivery_notes_placeholder');
    fireEvent.change(notesInput, { target: { value: 'Left at front door' } });
    
    // Click confirm button
    const confirmButton = screen.getByText('driver.confirm_delivery');
    fireEvent.click(confirmButton);
    
    // Should call the mutation
    expect(mutateMock).toHaveBeenCalled();
  });
  
  it('shows loading state during delivery confirmation', async () => {
    const useMutationMock = vi.spyOn(require('@tanstack/react-query'), 'useMutation');
    
    useMutationMock.mockReturnValue({
      mutate: vi.fn(),
      isPending: true, // Set to pending
      isSuccess: false,
      isError: false,
      error: null
    });
    
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    // Simulate QR code scan success
    (window as any).mockQrScanSuccess('shipment-123');
    
    await waitFor(() => {
      expect(screen.getByText('driver.confirming_delivery')).toBeInTheDocument();
    });
  });
  
  it('shows success state after delivery confirmation', async () => {
    const useMutationMock = vi.spyOn(require('@tanstack/react-query'), 'useMutation');
    
    useMutationMock.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isSuccess: true, // Set to success
      isError: false,
      error: null
    });
    
    render(
      <QueryClientProvider client={queryClient}>
        <DeliveryScanner shipmentId={123} />
      </QueryClientProvider>
    );
    
    // Simulate QR code scan success
    (window as any).mockQrScanSuccess('shipment-123');
    
    await waitFor(() => {
      expect(screen.getByText('driver.delivery_confirmed')).toBeInTheDocument();
    });
  });
});