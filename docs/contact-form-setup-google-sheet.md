# RoleLens contact form → Google Sheet + email (free)

**Set this up in the client's (RoleLens's) own Google account**, so RoleLens
owns the data (the sheet) and the enquiry emails — not the developer's personal
account. We'll do it together on a guided call, step by step, after the client
confirms. It keeps the custom form design, costs nothing, emails every enquiry,
and stores every submission in a Google Sheet.

Flow: form → POST to a Google Apps Script Web App → the script appends a row to
a Google Sheet **and** emails the enquiry.

**Prerequisite:** a Google account for RoleLens. The client has Microsoft 365,
not necessarily Google — so first decide which Google account hosts this:
either a free Google account the client creates (e.g. a RoleLens Gmail), or
their Google Workspace if they have one. Everything below is done signed in to
that account.

---

## 1. Create the Google Sheet
1. Create a sheet, e.g. **RoleLens enquiries**.
2. Put these headers in row 1 of `Sheet1`:

   `Timestamp | Name | Organization | Email | Designation | Country Code | Phone | Interest | Other Detail | Role To Discuss | Message | Consent | Source`

## 2. Add the Apps Script
In the sheet: **Extensions → Apps Script**, replace the contents with:

```javascript
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
    sheet.appendRow([
      new Date(), d.name, d.organization, d.email, d.designation,
      d.countryCode, d.phone, d.interest, d.otherDetail, d.roleToDiscuss,
      d.message, d.consent, d.source
    ]);
    MailApp.sendEmail({
      to: 'kartik@minutecreative.com',           // testing — change to contact@rolelens.in once confirmed
      subject: 'New RoleLens enquiry — ' + (d.name || ''),
      replyTo: d.email || '',
      body: [
        'Name: ' + d.name,
        'Organization: ' + d.organization,
        'Email: ' + d.email,
        'Designation: ' + d.designation,
        'Phone: ' + d.countryCode + ' ' + d.phone,
        'Interested in: ' + d.interest,
        'Other detail: ' + d.otherDetail,
        'Role to discuss: ' + d.roleToDiscuss,
        'Message: ' + d.message,
        'Consent: ' + d.consent,
        'Submitted: ' + d.submittedAt
      ].join('\n')
    });
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

## 3. Deploy as a Web App
1. **Deploy → New deployment → Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
3. **Deploy**, then authorize (approve the Google permission prompt).
4. Copy the **Web app URL** (ends in `/exec`).

## 4. Connect it to the site
In `src/content/interim-body.html`, paste the URL into the submit handler:

```js
var ENDPOINT=""; /* <<< paste your Google Apps Script Web App URL here */
```

Rebuild and deploy. Until the URL is set, the form just shows the "Thank you"
screen without sending (so the live page never errors).

## 5. Go live
Change the `to:` address in the Apps Script from `kartik@minutecreative.com` to
`contact@rolelens.in`, and in the site swap `kartik@minutecreative.com` back to
`contact@rolelens.in` (the "Prefer email?" link and the error message). Because
the sheet and script already live in the client's account, no further handover
is needed — it's theirs.

---

### Fields the website sends (JSON, `Content-Type: text/plain`, `mode: no-cors`)

`name, organization, email, designation, countryCode, phone, interest,
otherDetail, roleToDiscuss, message, consent, submittedAt, source`

> Note: `text/plain` + `no-cors` is the standard way to post a custom form to
> Apps Script from the browser without CORS errors. The browser can't read the
> script's reply in `no-cors` mode, so the page shows the thank-you optimistically;
> the row and the email still happen. Check the Sheet to confirm during testing.

### Spam note
The Web App URL is public once it's in the site. For a coming-soon page volume
is tiny; if spam appears, add a check in `doPost` (e.g. require `d.consent` and
an `@` in `d.email`) before the append/email.
