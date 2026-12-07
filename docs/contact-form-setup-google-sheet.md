# RoleLens contact form → Google Sheet + email (free)

Set this up signed in to a Google account that belongs to **RoleLens**, so
RoleLens owns the sheet and the inquiry emails. It keeps the custom form design,
costs nothing, emails every inquiry and stores every submission in a Google
Sheet.

Flow: form → POST to a Google Apps Script Web App → the script appends a row to
the sheet **and** emails the inquiry.

---

## 1. Create the Google Sheet
1. Create a sheet, e.g. **RoleLens inquiries**.
2. Put these headers in row 1 of `Sheet1`:

   `Timestamp | Name | Organization | Email | Designation | Country Code | Phone | Interest | Other Detail | Role To Discuss | Message | Consent | Source`

## 2. Add the Apps Script
In the sheet: **Extensions → Apps Script**, delete anything there, paste all of
the code below, and **Save**.

```javascript
// RoleLens contact form -> Google Sheet + branded email
var NOTIFY_TO  = 'inquiries@rolelens.in'; // where inquiry emails go (use your own address while testing)
var SHEET_NAME = 'Sheet1';                // the tab that holds the rows

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    SpreadsheetApp.getActiveSpreadsheet()
      .getSheetByName(SHEET_NAME)
      .appendRow([
        d.submittedAt || new Date(),
        d.name || '',
        d.organization || '',
        d.email || '',
        d.designation || '',
        d.countryCode || '',
        d.phone || '',
        d.interest || '',
        d.otherDetail || '',
        d.roleToDiscuss || '',
        d.message || '',
        d.consent === true ? 'Yes' : 'No',
        d.source || ''
      ]);

    MailApp.sendEmail({
      to: NOTIFY_TO,
      replyTo: d.email || NOTIFY_TO,
      subject: 'New RoleLens inquiry - ' + (d.name || 'Website'),
      htmlBody: emailHtml(d)
    });

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function emailHtml(d) {
  function row(label, value) {
    if (!value) return '';
    return '<tr>' +
      '<td style="padding:10px 0;width:150px;color:#6b7a72;border-bottom:1px solid #eef2ee;">' + esc(label) + '</td>' +
      '<td style="padding:10px 0;border-bottom:1px solid #eef2ee;color:#10261F;">' + esc(value) + '</td></tr>';
  }
  var phone = [d.countryCode, d.phone].filter(String).join(' ');
  var first = esc((d.name || 'sender').split(' ')[0]);
  return '' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F6F1;padding:28px 16px;font-family:Segoe UI,Arial,sans-serif;">' +
    '<tr><td align="center">' +
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#ffffff;border:1px solid #C9DDCB;border-radius:16px;overflow:hidden;">' +
        '<tr><td style="background:#10261F;padding:22px 28px;color:#CFEBDD;font-size:20px;font-weight:700;">RoleLens' +
          '<span style="float:right;font-size:12px;color:#74CB85;padding-top:7px;">New inquiry</span></td></tr>' +
        '<tr><td style="padding:26px 28px 6px;">' +
          '<div style="font-size:18px;font-weight:600;color:#10261F;">You have a new inquiry</div>' +
          '<div style="font-size:14px;color:#4a5a52;padding-top:4px;">Submitted through the RoleLens website contact form.</div></td></tr>' +
        '<tr><td style="padding:12px 28px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;">' +
          row('Name', d.name) +
          row('Organization', d.organization) +
          row('Email', d.email) +
          row('Designation', d.designation) +
          row('Phone', phone) +
          row('Interested in', d.interest) +
          row('Other detail', d.otherDetail) +
          row('Role to discuss', d.roleToDiscuss) +
        '</table></td></tr>' +
        (d.message
          ? '<tr><td style="padding:4px 28px 8px;"><div style="font-size:13px;color:#6b7a72;padding-bottom:6px;">Message</div>' +
            '<div style="background:#F3F6F1;border:1px solid #CFEBDD;border-radius:10px;padding:14px 16px;font-size:14px;line-height:1.6;color:#10261F;">' + esc(d.message) + '</div></td></tr>'
          : '') +
        '<tr><td style="padding:18px 28px 8px;">' +
          '<a href="mailto:' + esc(d.email || NOTIFY_TO) + '" style="display:inline-block;background:#0F5E5B;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:999px;">Reply to ' + first + '</a></td></tr>' +
        '<tr><td style="padding:14px 28px 24px;font-size:12px;color:#9aa89f;">' +
          'Consent: ' + (d.consent === true ? 'Yes' : 'No') +
          ' &nbsp;&middot;&nbsp; Submitted: ' + esc(d.submittedAt || '') +
          ' &nbsp;&middot;&nbsp; Source: ' + esc(d.source || '') + '</td></tr>' +
      '</table></td></tr></table>';
}
```

## 3. Deploy as a Web App
1. **Deploy → New deployment → Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
3. **Deploy**, then authorize (approve the Google permission prompt the first time).
4. Copy the **Web app URL** (it ends in `/exec`).

## 4. Connect it to the site
In `src/content/interim-body.html`, paste the URL into the submit handler:

```js
var ENDPOINT = ""; /* <<< paste your Google Apps Script Web App URL here */
```

Rebuild and deploy. Until the URL is set, the form just shows the "Thank you"
screen without sending, so the live page never errors.

## 5. Test, then go live
- Submit the form once. Confirm a new row appears in the sheet and the email
  arrives, formatted.
- While testing you can set `NOTIFY_TO` to your own address; change it back to
  `inquiries@rolelens.in` before go-live. Because the sheet and script already
  live in RoleLens's account, nothing needs to be handed over.

---

### Fields the website sends (JSON, `Content-Type: text/plain`, `mode: no-cors`)

`name, organization, email, designation, countryCode, phone, interest,
otherDetail, roleToDiscuss, message, consent, submittedAt, source`

> The form posts with `text/plain` + `no-cors`, so the browser sends the request
> without a CORS preflight. The page can't read the script's reply in `no-cors`
> mode, so it shows the thank-you optimistically; the row and the email still
> happen. Check the sheet to confirm during testing.

### Spam note
The Web App URL is public once it's in the site. Volume on a coming-soon page is
tiny; if spam appears, add a guard at the top of `doPost` (e.g. require
`d.email` contains an `@`) before the append/email.
