import { getAccessToken } from './workspaceAuth';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  modifiedTime?: string;
  size?: string;
}

/**
 * Uploads a file Blob (e.g. Court Master Exhibit PDF) to Google Drive.
 */
export const uploadFileToDrive = async (
  blob: Blob,
  fileName: string,
  description?: string
): Promise<{ id: string; name: string; webViewLink?: string }> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Authentication required. Please sign in with Google to save to Drive.');
  }

  const metadata = {
    name: fileName,
    mimeType: blob.type || 'application/pdf',
    description: description || 'Court of Appeal Record — Schulz Master Exhibit Compiler',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  // Convert blob to base64 or read as ArrayBuffer for multipart upload
  const fileArrayBuffer = await blob.arrayBuffer();
  const fileBytes = new Uint8Array(fileArrayBuffer);
  
  // Build multipart body
  const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
    metadata
  )}`;
  const mediaPartHeader = `${delimiter}Content-Type: ${metadata.mimeType}\r\nContent-Transfer-Encoding: binary\r\n\r\n`;

  const enc = new TextEncoder();
  const part1 = enc.encode(metadataPart);
  const part2 = enc.encode(mediaPartHeader);
  const part3 = fileBytes;
  const part4 = enc.encode(closeDelimiter);

  const totalLength = part1.length + part2.length + part3.length + part4.length;
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  combined.set(part1, offset);
  offset += part1.length;
  combined.set(part2, offset);
  offset += part2.length;
  combined.set(part3, offset);
  offset += part3.length;
  combined.set(part4, offset);

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: combined,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive upload failed (${response.status}): ${errText}`);
  }

  const result = await response.json();
  return result;
};

/**
 * Searches and lists files from user's Google Drive.
 */
export const listDriveFiles = async (searchTerm?: string): Promise<DriveFileItem[]> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Authentication required. Please sign in with Google.');
  }

  let q = "trashed = false";
  if (searchTerm && searchTerm.trim()) {
    const escaped = searchTerm.replace(/'/g, "\\'");
    q += ` and (name contains '${escaped}' or fullText contains '${escaped}')`;
  }

  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('q', q);
  url.searchParams.set('pageSize', '25');
  url.searchParams.set('fields', 'files(id, name, mimeType, webViewLink, modifiedTime, size)');
  url.searchParams.set('orderBy', 'modifiedTime desc');

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Failed to list Google Drive files: ${err}`);
  }

  const data = await response.json();
  return data.files || [];
};

declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

/**
 * Loads the Google API client script and initializes Google Picker.
 */
export const openGooglePicker = async (
  onPicked: (file: { id: string; name: string; mimeType: string; url?: string }) => void,
  onError?: (err: Error) => void
): Promise<void> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Please sign in with Google to browse Drive files.');
  }

  const loadGapiScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        resolve();
        return;
      }
      const existing = document.getElementById('google-api-script');
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', (e) => reject(e));
        return;
      }
      const script = document.createElement('script');
      script.id = 'google-api-script';
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => resolve();
      script.onerror = (e) => reject(e);
      document.body.appendChild(script);
    });
  };

  try {
    await loadGapiScript();

    await new Promise<void>((resolve, reject) => {
      if (!window.gapi) return reject(new Error('window.gapi unavailable'));
      window.gapi.load('picker', {
        callback: resolve,
        onerror: reject,
      });
    });

    const pickerOrigin =
      window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    if (!window.google?.picker) {
      throw new Error('Google Picker library failed to load.');
    }

    const picker = new window.google.picker.PickerBuilder()
      .addView(window.google.picker.ViewId.DOCS)
      .addView(window.google.picker.ViewId.PDFS)
      .setOAuthToken(token)
      .setOrigin(pickerOrigin)
      .setCallback((data: any) => {
        if (data.action === window.google.picker.Action.PICKED) {
          const doc = data.docs[0];
          onPicked({
            id: doc.id,
            name: doc.name,
            mimeType: doc.mimeType,
            url: doc.url,
          });
        }
      })
      .build();

    picker.setVisible(true);
  } catch (err: any) {
    console.warn('Google Picker iframe launch fallback:', err);
    if (onError) onError(err);
    else throw err;
  }
};
