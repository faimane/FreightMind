interface WindowWithMSStream extends Window {
  MSStream?: unknown;
}

function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as WindowWithMSStream).MSStream;
}

function isAndroid(): boolean {
  return /Android/i.test(navigator.userAgent);
}

export async function downloadFile(
  blob: Blob,
  filename: string,
  onFallback?: () => void
): Promise<void> {
  const url = window.URL.createObjectURL(blob);

  try {
    if (isIOS()) {
      const file = new File([blob], filename, { type: blob.type });
      const canWebShare = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] });

      if (canWebShare) {
        try {
          await navigator.share({ files: [file], title: filename });
          return;
        } catch (shareErr: unknown) {
          if (shareErr instanceof DOMException && shareErr.name === 'AbortError') {
            return;
          }
        }
      }

      const tab = window.open(url, '_blank');
      if (!tab) {
        onFallback?.();
      }
      return;
    }

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    setTimeout(() => window.URL.revokeObjectURL(url), 3000);
  }
}

export function getGeoErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case GeolocationPositionError.PERMISSION_DENIED:
      return 'Location access was denied. Please allow location in your browser or device settings and try again.';
    case GeolocationPositionError.TIMEOUT:
      return 'GPS signal is weak or unavailable. Please move to an open area and try again.';
    case GeolocationPositionError.POSITION_UNAVAILABLE:
      return 'Your location is currently unavailable. Please check your GPS settings and try again.';
    default:
      return 'Failed to get your location. Please try again.';
  }
}

export const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 60000,
};
