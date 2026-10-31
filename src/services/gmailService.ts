import { getAccessToken, getCurrentUser } from './workspaceAuth';

export interface SendEmailOptions {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  bodyText: string;
  attachmentBlob?: Blob;
  attachmentFileName?: string;
}

export interface SendEmailResult {
  id: string;
  threadId: string;
  labelIds?: string[];
}

/**
 * Encodes string to base64url format required by Gmail API.
 */
function base64UrlEncode(str: string): string {
  // Convert UTF-8 string to base64
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Converts ArrayBuffer to base64 string.
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Sends a formal court electronic service email using Gmail API.
 * Caller MUST present a user confirmation dialog before invoking this method!
 */
export const sendCourtServiceEmail = async (
  options: SendEmailOptions
): Promise<SendEmailResult> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Authentication required. Please sign in with Google to send via Gmail.');
  }

  const currentUser = getCurrentUser();
  const senderEmail = currentUser?.email || 'me';

  const boundary = `boundary_${Date.now().toString(16)}`;

  let rawMessage = '';
  rawMessage += `From: ${senderEmail}\r\n`;
  rawMessage += `To: ${options.to.trim()}\r\n`;
  if (options.cc && options.cc.trim()) {
    rawMessage += `Cc: ${options.cc.trim()}\r\n`;
  }
  if (options.bcc && options.bcc.trim()) {
    rawMessage += `Bcc: ${options.bcc.trim()}\r\n`;
  }
  rawMessage += `Subject: ${options.subject.trim()}\r\n`;
  rawMessage += `MIME-Version: 1.0\r\n`;

  if (options.attachmentBlob && options.attachmentFileName) {
    rawMessage += `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`;
    
    // Body part
    rawMessage += `--${boundary}\r\n`;
    rawMessage += `Content-Type: text/plain; charset="UTF-8"\r\n`;
    rawMessage += `Content-Transfer-Encoding: 7bit\r\n\r\n`;
    rawMessage += `${options.bodyText}\r\n\r\n`;

    // Attachment part
    const attachBuffer = await options.attachmentBlob.arrayBuffer();
    const attachBase64 = arrayBufferToBase64(attachBuffer);

    rawMessage += `--${boundary}\r\n`;
    rawMessage += `Content-Type: ${options.attachmentBlob.type || 'application/pdf'}; name="${options.attachmentFileName}"\r\n`;
    rawMessage += `Content-Disposition: attachment; filename="${options.attachmentFileName}"\r\n`;
    rawMessage += `Content-Transfer-Encoding: base64\r\n\r\n`;
    // Chunk base64 into 76-character lines per MIME RFC
    const chunked = attachBase64.match(/.{1,76}/g)?.join('\r\n') || attachBase64;
    rawMessage += `${chunked}\r\n\r\n`;
    rawMessage += `--${boundary}--\r\n`;
  } else {
    rawMessage += `Content-Type: text/plain; charset="UTF-8"\r\n\r\n`;
    rawMessage += options.bodyText;
  }

  // Base64url encode the entire raw MIME email
  // For binary attachment safe base64url:
  const enc = new TextEncoder();
  const rawBytes = enc.encode(rawMessage);
  let binary = '';
  for (let i = 0; i < rawBytes.byteLength; i++) {
    binary += String.fromCharCode(rawBytes[i]);
  }
  const encodedRaw = btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: encodedRaw,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gmail API error (${response.status}): ${errText}`);
  }

  const result: SendEmailResult = await response.json();
  return result;
};
