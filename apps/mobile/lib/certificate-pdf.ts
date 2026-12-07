import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function shareCertificatePdf(payload: {
  displayName: string;
  track: string;
  score: number;
  code: string;
  issuedAt: string;
}) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>
body{font-family:system-ui,sans-serif;padding:40px;text-align:center;color:#1e293b}
.brand{color:#04AA6D;font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:12px}
h1{margin:16px 0;font-size:28px}
.name{font-size:22px;font-weight:600;margin:20px 0}
.meta{color:#64748b;font-size:14px;margin:8px 0}
code{font-family:monospace}
</style></head><body>
<p class="brand">CodeLab VTYS</p>
<h1>Katılım Belgesi</h1>
<p class="name">${escapeHtml(payload.displayName)}</p>
<p class="meta">${escapeHtml(payload.track)} track — %${payload.score}</p>
<p class="meta">Kod: <code>${escapeHtml(payload.code)}</code></p>
<p class="meta">${escapeHtml(payload.issuedAt)}</p>
</body></html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Sertifika PDF',
    });
  }
  return uri;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}