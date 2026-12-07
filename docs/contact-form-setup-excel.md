# RoleLens contact form → Excel + email (Microsoft 365 / Power Automate)

Set this up signed in to the **inquiries@rolelens.in** Microsoft account, so
RoleLens owns the Excel file and the inquiry emails. It keeps the custom form
design exactly as it is: the form posts the submission to a Power Automate flow,
which adds a row to your Excel file **and** sends you the designed email.

Flow: form → POST to a Power Automate HTTP trigger → "Add a row into a table"
(Excel Online Business) + "Send an email (V2)" (Outlook).

> **Licence note (read first).** The "When an HTTP request is received" trigger
> is a Power Automate **premium** connector. Microsoft 365 Business plans include
> standard Power Automate but not this trigger. To use it you need a Power
> Automate Premium licence (there is a free 90-day trial), or run the flow as an
> Azure Logic App (pay-per-run, a fraction of a cent per submission). If you want
> a zero-cost route instead, the Google Sheet option
> (`docs/contact-form-setup-google-sheet.md`) is free with no premium licence.

---

## 1. Prepare the Excel file
1. In the inquiries@rolelens.in OneDrive, open your Excel file (e.g. **RoleLens inquiries.xlsx**).
2. Put these headers in row 1:

   `Timestamp | Name | Organization | Email | Designation | Country Code | Phone | Interest | Other Detail | Role To Discuss | Message | Consent | Source`
3. Select that header row → **Insert → Table** (tick "My table has headers").
   Name the table (Table Design → Table Name) **Inquiries**. Save.

   *(Power Automate can only write into a named Table, not a plain sheet.)*

## 2. Create the flow
1. Go to **make.powerautomate.com** → **Create → Instant cloud flow** → skip the
   trigger picker → search and choose **"When an HTTP request is received"**.
2. Click **Use sample payload to generate schema** and paste:

```json
{
  "name": "",
  "organization": "",
  "email": "",
  "designation": "",
  "countryCode": "",
  "phone": "",
  "interest": "",
  "otherDetail": "",
  "roleToDiscuss": "",
  "message": "",
  "consent": true,
  "submittedAt": "",
  "source": ""
}
```

   This fills the trigger's schema, so each field is available as a dynamic value.

## 3. Add the row to Excel
**+ New step → Excel Online (Business) → Add a row into a table.**
- Location: OneDrive for Business · Document Library: OneDrive · File: your xlsx · Table: **Inquiries**.
- Map the columns to the trigger's dynamic fields:

  | Column | Value |
  |---|---|
  | Timestamp | `submittedAt` |
  | Name | `name` |
  | Organization | `organization` |
  | Email | `email` |
  | Designation | `designation` |
  | Country Code | `countryCode` |
  | Phone | `phone` |
  | Interest | `interest` |
  | Other Detail | `otherDetail` |
  | Role To Discuss | `roleToDiscuss` |
  | Message | `message` |
  | Consent | `consent` |
  | Source | `source` |

## 4. Send the email
**+ New step → Office 365 Outlook → Send an email (V2).**
- **To:** inquiries@rolelens.in  *(use your own address while testing)*
- **Subject:** `New RoleLens inquiry — ` then the `name` dynamic field.
- **Body:** switch the body editor to **Code view** (the `</>` button), then paste
  the whole contents of `docs/inquiry-email.html`. The `@{...}` tokens in that
  file already point at the parsed fields; if your action is named differently,
  replace them with the matching dynamic value.
- Advanced options → **Reply To:** the `email` dynamic field (so Reply goes to the sender).

Save the flow.

## 5. Get the URL and connect the site
1. Open the trigger step again — it now shows the **HTTP POST URL**. Copy it.
2. In `src/content/interim-body.html`, paste it into the submit handler:

```js
var ENDPOINT = ""; /* <<< paste the Power Automate HTTP POST URL here */
```

3. Rebuild and deploy. Until the URL is set, the form just shows the "Thank you"
   screen without sending, so the live page never errors.

## 6. Test, then go live
- Submit the form once. Confirm a new row appears in the Excel table and the
  email arrives.
- When it's confirmed, change the Outlook **To:** from your test address to
  inquiries@rolelens.in. Everything already lives in the client's account, so no
  handover is needed.

---

### Fields the website sends (JSON, `Content-Type: text/plain`, `mode: no-cors`)

`name, organization, email, designation, countryCode, phone, interest,
otherDetail, roleToDiscuss, message, consent, submittedAt, source`

> The form posts with `text/plain` + `no-cors`, so the browser sends the request
> without a CORS preflight. The page can't read the flow's reply in `no-cors`
> mode, so it shows the thank-you optimistically; the Excel row and the email
> still happen. Check the Excel file to confirm during testing.

### Spam note
The HTTP URL is public once it's in the site. Volume on a coming-soon page is
tiny; if spam appears, add a **Condition** in the flow (e.g. require `consent`
is true and `email` contains `@`) before the add-row/email steps.
