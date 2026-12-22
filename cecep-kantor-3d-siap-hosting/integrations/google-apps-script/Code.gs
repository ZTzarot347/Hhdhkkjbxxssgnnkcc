/**
 * Google Apps Script (Code.gs) untuk AI Agent Cecep — Kantor 3D
 *
 * Fitur:
 * 1. Simpan ringkasan / hasil alur ke Google Docs di folder Google Drive pilihan Anda.
 * 2. Jembatan opsional posting ke Halaman Facebook via Meta Graph API (token aman di Script Properties).
 *
 * Cara atur Script Properties (Project Settings -> Script properties):
 * - DRIVE_FOLDER_ID : ID folder Google Drive tujuan (wajib untuk simpan Google Docs)
 * - FB_PAGE_ID      : ID Halaman Facebook (opsional, untuk posting Facebook)
 * - FB_PAGE_TOKEN   : Page Access Token Meta (opsional, JANGAN taruh di HTML/JS)
 * - SECRET_KEY      : Kata sandi acak opsional untuk validasi pengirim
 */

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    // Validasi kunci rahasia opsional jika SECRET_KEY diset di Script Properties
    const expectedSecret = props.getProperty('SECRET_KEY') || '';
    if (expectedSecret && data.secret !== expectedSecret) {
      return jsonOut({ status: 'gagal', pesan: 'Akses ditolak: secret tidak cocok.' });
    }

    const aksi = String(data.aksi || 'simpan_ringkasan_obrolan').toLowerCase();

    if (aksi === 'posting_facebook') {
      return handlePostingFacebook(data, props);
    }

    return handleSimpanGoogleDocs(data, props);
  } catch (err) {
    return jsonOut({ status: 'gagal', pesan: String(err) });
  }
}

function handleSimpanGoogleDocs(data, props) {
  const folderId = props.getProperty('DRIVE_FOLDER_ID') || '';
  if (!folderId) {
    return jsonOut({
      status: 'gagal',
      pesan: 'DRIVE_FOLDER_ID belum diisi di Script Properties.'
    });
  }

  const folder = DriveApp.getFolderById(folderId);
  const waktu = data.waktu || new Date().toLocaleString('id-ID');
  const judul = 'Hasil AI Agent - ' + waktu;

  const doc = DocumentApp.create(judul);
  const body = doc.getBody();
  body.appendParagraph(judul).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph('Penyedia: ' + (data.penyedia || 'Gemini'));
  body.appendParagraph('ID Perintah: ' + (data.id_perintah || '-'));
  body.appendParagraph('Pertanyaan / Topik:').setBold(true);
  body.appendParagraph(data.pertanyaan || '-');
  body.appendParagraph('Ringkasan:').setBold(true);
  body.appendParagraph(data.ringkasan || '-');
  body.appendParagraph('Hasil Lengkap:').setBold(true);
  body.appendParagraph(data.jawaban_lengkap || '-');
  doc.saveAndClose();

  const file = DriveApp.getFileById(doc.getId());
  file.moveTo(folder);

  return jsonOut({
    status: 'berhasil',
    documentId: doc.getId(),
    url: doc.getUrl()
  });
}

function handlePostingFacebook(data, props) {
  const pageId = props.getProperty('FB_PAGE_ID') || '';
  const pageToken = props.getProperty('FB_PAGE_TOKEN') || '';
  if (!pageId || !pageToken) {
    return jsonOut({
      status: 'gagal',
      pesan: 'FB_PAGE_ID atau FB_PAGE_TOKEN belum diisi di Script Properties.'
    });
  }

  const message = String(data.caption || data.pesan || '').trim();
  if (!message) {
    return jsonOut({ status: 'gagal', pesan: 'Teks caption tidak boleh kosong.' });
  }

  const endpoint = 'https://graph.facebook.com/v20.0/' + encodeURIComponent(pageId) + '/feed';
  const payload = {
    message: message,
    access_token: pageToken
  };

  if (data.link) {
    payload.link = String(data.link);
  }

  const res = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    payload: payload,
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  const bodyText = res.getContentText();
  if (code < 200 || code >= 300) {
    return jsonOut({ status: 'gagal', httpCode: code, pesan: bodyText });
  }

  const parsed = JSON.parse(bodyText);
  return jsonOut({
    status: 'berhasil',
    postId: parsed.id || ''
  });
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
