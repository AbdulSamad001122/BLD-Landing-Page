# Kajabi setup for the quiz (`/api/quiz-submit`)

When someone finishes the quiz, the browser POSTs `{ email, first, code }` to `/api/quiz-submit` (a Vercel
serverless function, [api/quiz-submit.js](../api/quiz-submit.js)). The function rebuilds the whole result from
`code` on the server and sends it to Kajabi. The browser waits at most 2.5 s, ignores the answer and opens
`/result?r=<code>`. Kajabi still gets the data if the person closes the tab, because the function keeps running.

## 1. What the Kajabi API docs say (researched 2026-12-28)

Sources: the official OpenAPI spec [developers.kajabi.com/openapi.yaml](https://developers.kajabi.com/openapi.yaml)
(Kajabi API V1, spec version 1.2.0), the docs site [developers.kajabi.com](https://developers.kajabi.com/) and its
[llms-full.txt](https://developers.kajabi.com/llms-full.txt), and Kajabi's help articles
[Using Kajabi's Public API](https://help.kajabi.com/en/articles/12696419-using-kajabi-s-public-api) and [Liquid objects in email marketing](https://help.kajabi.com/en/articles/12696110-how-to-create-and-use-liquid-objects-in-email-marketing).
A second, independent pass checked every claim below against the same sources.

**Confirmed in the official docs**

| What | Detail |
|---|---|
| Base URL | `https://api.kajabi.com`, paths start with `/v1` |
| Token | `POST /v1/oauth/token`, body `application/x-www-form-urlencoded`: `grant_type=client_credentials`, `client_id`, `client_secret`. The response has `access_token`, `refresh_token`, `token_type: "Bearer"` and `expires_in` (seconds). Tokens last **7 days** by default (help article); rotating or deleting the key kills them. An auth failure returns 400/401 with `{ "error": "..." }`. (spec path `/v1/oauth/token`) |
| Keys | Kajabi → Settings → **Public API** (under Account). Only the **Owner or a Co-owner** can create, rotate or delete keys. Permissions start all selected and **cannot be changed later** (delete and recreate instead). Allow up to ~10 minutes after the API is switched on before testing. These are **not** the older API key/secret used for Zapier. |
| Plan | "The Public API is included with the current Pro plan." Basic and Growth can buy the "Public API Beta Access" add-on ($25/month) through Support ([help article](https://help.kajabi.com/en/articles/12696419-using-kajabi-s-public-api)). |
| Request format | JSON:API: `Content-Type: application/vnd.api+json`, `Authorization: Bearer <access_token>` |
| Form submit | `POST /v1/forms/{id}/submit` with body `{ "data": { "type": "form_submissions", "attributes": { "name", "email", ... } } }`. `name` and `email` are **required**, and the email must be valid and deliverable. Returns 201. Side effects listed by Kajabi: double opt-in email if needed, subscribes the contact, **adds the form's tags, starts its sequences, fires its webhooks and automations**. [Submit form](https://developers.kajabi.com/api-reference/forms/submit-form) |
| Custom fields in that body | These are keyed by the field's **handle** (`custom_1`, `custom_2`, …), **not by its title**. The spec lists `custom_N` under `form_submission_attributes` with the note "Support depends on custom fields of a site". |
| Title → handle | `GET /v1/custom_fields?filter[site_id]=…` returns `{ handle: "custom_1", title: "Favorite Song", type, required, archived }` for each field (handles run custom_1 … custom_150). The function ignores **archived** fields, so an old field with the same title can't steal the value. [List custom fields](https://developers.kajabi.com/api-reference/custom-fields/list-custom-fields) |
| Site id | `GET /v1/forms/{id}` → `data.relationships.site.data.id` |
| Contact id after submit | The submit response does **not** include the contact, and there is **no exact-email filter** and no upsert. Use `GET /v1/contacts?filter[site_id]=…&filter[email_contains]=…` and pick the exact (case-insensitive) match; the function pages through up to 300 results. `POST /v1/contacts` would create a contact but does not fire the form's automations, so submit → look up → PATCH is the right order. |
| Update contact | `PATCH /v1/contacts/{id}` with `{ "data": { "type": "contacts", "id": "…", "attributes": { "custom_N": "…" } } }` ("See custom_fields endpoint to discover attributes for using custom fields attributes") |
| Add tag | `POST /v1/contacts/{contact_id}/relationships/tags` with `{ "data": [{ "type": "contact_tags", "id": "<TAG_ID>" }] }`. The tag must already exist. Tag ids come from `GET /v1/contact_tags?filter[name_cont]=…`. |
| Errors | JSON:API `{ "errors": [{ "status", "title", "detail", "source": { "pointer" } }] }`, with 400/401/403/404/422 |

**Not confirmed / assumptions**

- **Rate limits:** Kajabi says it "enforces rate limits" but publishes no numbers or headers (ask Support). The function retries once on 429 (honouring `Retry-After` up to 3 s) and makes about 5 calls per quiz once its cache is warm.
- **Key permissions:** no per-endpoint scope list is documented. Keep the defaults (all selected) unless Kajabi Support says otherwise.
- **Custom fields may be dropped by form submit.** One developer reported (GitHub, not Kajabi) that `custom_N` values sent to `/forms/{id}/submit` were silently discarded, and that a field only saves when it is **added to that form**. That is why the function also writes the same values with `PATCH /v1/contacts/{id}` right after the submit. Kajabi's own help also says a custom field is created by adding it to a form. Check this in the test send (section 5). (`GET /v1/forms/{id}?include=fields` lists the fields attached to the form.)
- **Token lifetime:** the function uses `expires_in` from the response (1 h if it is ever missing) and renews 60 s early.
- **Contact timing:** the contact is assumed to be searchable a moment after the submit. The function looks for it up to 3 times, about 1 s apart.

## 2. How the function behaves

1. Accepts POST only (otherwise 405). The `Origin` (or `Referer`) host must be exactly `biglogodeals.vercel.app`, `localhost`, this deployment's own `VERCEL_URL` / `VERCEL_BRANCH_URL` (Vercel system env vars, on by default, so a preview accepts its own pages), or a host listed in `KAJABI_ALLOWED_HOSTS` (otherwise 403). There is deliberately **no `biglogodeals-*.vercel.app` wildcard**: anyone can create a Vercel project called "biglogodeals-something". Only `application/json` or `text/plain` bodies (otherwise 415). Limit: **20 requests per IP per minute** (otherwise 429). The JSON body may be at most 2 KB (otherwise 413).
2. Validates `email` (sane format, ≤ 254 characters) and `code` (`decode(code)` must work). Both give 400 if wrong. `first` is optional, trimmed and cut to 80 characters. If it is missing, Kajabi gets the name "Friend", because Kajabi requires a name.
3. Recomputes everything with `computeResult(decode(code))`. Numbers from the browser are never used.
4. Kajabi: token (cached; concurrent requests share one token request) → form → site id (cached) → custom-field handles by title (cached 10 min) → **form submit** with name, email and fields → find the contact by exact email → **PATCH** the same fields → add the **Segment tag last**.
   Each call has an 8 s timeout and one retry on 429. Calls other than the submit are also retried once on 5xx. **The form submit is never retried on 5xx or on a timeout**, because Kajabi may already have processed it and a second submit would fire its automations twice.
5. Answers `{ ok: true }` or `{ ok: false, error: "<code>" }` (`not_configured`, `invalid_email`, `invalid_code`, `forbidden_origin`, `rate_limited`, `kajabi_submit`, `kajabi_contact`, …). Kajabi's error bodies are never passed back.
6. Logs contain only the step and the HTTP status. They never contain the email, name, token or Kajabi bodies.

**The rate limit is best-effort.** It lives in the memory of one warm serverless instance, so a cold start or a second instance starts from zero. It stops casual repeat-posting, not a determined attacker. If abuse ever shows up, use Vercel's Firewall rate limiting or BotID instead.

### Field mapping (the `FIELDS` object at the top of `api/quiz-submit.js`)

| Kajabi field title (must match exactly; upper/lower case is ignored) | Value (Example 1: calc1 B, calc2 A, calc3 B) |
|---|---|
| Current Clients Count | stand-in client count, e.g. `6` |
| Monthly Fee Per Client | stand-in fee, e.g. `$1,250` |
| Proposals Per Win | stand-in, e.g. `4` |
| Clients Replaced | `11` |
| Extra Clients | `5` |
| Annual Roster | `$90,000` |
| Proposals Avoided | `44` |
| Price Line | copy text, or empty for "Rarely" |
| Near Miss Story | copy text (with [LOGO_BAR] filled in) |
| Focus Area | `ATTRACT. <text>` / `CLOSE. …` / `REPEAT. …` (the doc's punctuation) |
| Workshop Loop | copy text |
| *(title in `KAJABI_FIELD_RESULT_CODE`)* | the result code, e.g. `1ABAB…` |
| *(title in `KAJABI_FIELD_RESULT_URL`)* | `https://biglogodeals.vercel.app/result?r=<code>` |
| *(title in `KAJABI_FIELD_SPLIT`)* | `0` or `1` (A/B split for subject-line tests) |

`KAJABI_TEXT_FORMAT=name` switches the four text fields to block names (`Price_Line 1`, `Near_Miss 3`,
`Focus_Area 2 (Close)`, `Workshop_Loop 2`). The default is the full copy text. A field title that is not found in
Kajabi is skipped and a warning is logged (title only).

## 3. Vercel → Settings → Environment Variables (for Alefiya)

Add these to **Production** (and **Preview** if previews should also write to Kajabi; they would write to the same
Kajabi account). Values come from Burhan or Kajabi and are typed straight into Vercel, never into chat, email or git.
After adding them, **redeploy**, because env vars only apply to new deployments.

| Name | Required | What it is |
|---|---|---|
| `KAJABI_CLIENT_ID` | yes | from Kajabi Settings → Public API |
| `KAJABI_CLIENT_SECRET` | yes | from Kajabi Settings → Public API (mark as Sensitive) |
| `KAJABI_FORM_ID` | no | defaults to `2149822428` (Quiz Takers Form) |
| `KAJABI_FIELD_RESULT_CODE` | no | exact **title** of the result-code custom field; defaults to `Result Code` |
| `KAJABI_FIELD_RESULT_URL` | optional | exact title of a "Results Link" field, if Burhan prefers a full-URL field |
| `KAJABI_TAG_SEGMENT_A` | optional | the Segment A tag: its numeric **tag id**, or its **exact name** (looked up once, then cached). Default: **Quiz Taker Segment A**, the name Burhan put in the shared doc |
| `KAJABI_TAG_SEGMENT_B` | 〃 | the same for Segment B (default **Quiz Taker Segment B**) |
| `KAJABI_TAG_SEGMENT_C` | 〃 | the same for Segment C (default **Quiz Taker Segment C**) |
| `KAJABI_FIELD_SPLIT` | optional | exact title of the field Burhan's subject-line A/B test splits on. Gets `0` or `1`, from a hash of the email: about half each, and the same group on a retake. Default: **Quiz Emails A/B Split Random**, the field Burhan created |
| `KAJABI_TEXT_FORMAT` | no | `full` (default) or `name` |
| `KAJABI_ALLOWED_HOSTS` | no | extra allowed hosts, comma-separated (e.g. a future custom domain) |
| `KAJABI_DRY_RUN` | **never in production** | `1` = only read from Kajabi and answer with what would be sent |

Also keep **"Automatically expose System Environment Variables"** switched on (Vercel default), so previews accept
their own `VERCEL_URL`.

Until `KAJABI_CLIENT_ID` and `KAJABI_CLIENT_SECRET` are set, the endpoint answers `503 not_configured`. The quiz
ignores that and the result page works normally.

If a segment tag is set by **name** and no Kajabi tag has exactly that name, the contact and its fields are still saved,
no tag is added, and the log shows `KAJABI_TAG_SEGMENT_X: no Kajabi tag named "…"` (response `kajabi_tag_lookup`).
Without the tag the results email does not fire, so fix the name and check with `node tools/kajabi-check.mjs` (it reads `.env`).

### Testing locally (no writes)

`npm run dev` (or `vite preview` after a build) serves `/api/quiz-submit` on your computer with the `KAJABI_*` values
from `.env`. It is a **dry run** by default: it reads the form, fields and tags from Kajabi and answers with the fields,
handles, values and tag it would send, but creates or changes nothing. Only `KAJABI_LIVE_LOCAL=1` in `.env` makes a local
run write for real; use that only for the agreed test send.

## 4. What Burhan needs to do in Kajabi

1. **API access:** confirm the plan includes the Public API (current Pro, or the $25/month add-on). As Owner or Co-owner, create a key in
   Settings → **Public API**. Keep all permissions selected (they can't be edited afterwards). It covers forms (read + submit),
   custom fields (read), contacts (read + update), and adding tags to contacts. Give the client id and secret to Alefiya directly for Vercel.
2. **Custom fields:** the 11 existing titles must stay **exactly** as listed above (upper/lower case does not matter, spaces and wording do). Add
   one more, e.g. **"Result Code"** (or "Results Link" if he would rather store the whole URL), and tell us its exact title.
   **Add every one of these fields to the "Quiz Takers Form"** (Kajabi reportedly only saves fields that are attached to the form).
   **Price Line, Near Miss Story, Focus Area and Workshop Loop hold up to ~460 characters of copy**, so they should be
   multi-line (paragraph) fields, not single-line text, in case Kajabi caps single-line values.
3. **Tags:** create one tag per segment (A, B, C), named however Burhan likes, and write the **exact names** in the shared
   doc. They go into `KAJABI_TAG_SEGMENT_A/B/C` as they are (or as tag ids; `tools/kajabi-check.mjs` lists every tag with its id).
4. **Email timing (important):** the form submit fires the form's automations immediately, and our PATCH that
   guarantees the fields lands a second or two later. The segment tag is added **last**, after the fields are saved.
   So the results email should be triggered by **"Tag added: <the segment tag>"** (or have a short delay), not by
   "form submitted". Otherwise the first email may go out with empty merge tags.
5. Which text the fields should hold (full copy or block names) is still the client's call. It is one env var (`KAJABI_TEXT_FORMAT`).

### The per-person link in emails

Kajabi inserts a custom field into an email as a Liquid object named after its handle: **`{{custom_N}}`** (no
`contact.` prefix), where N is that field's number ([Kajabi help](https://help.kajabi.com/en/articles/12696110-how-to-create-and-use-liquid-objects-in-email-marketing)). It "only fills in for contacts who've
submitted an answer", which every quiz taker has. Pick it from the email editor's **Personalize** menu so the number is right.

- If the field stores the **code**: `https://biglogodeals.vercel.app/result?r={{custom_N}}`. Burhan's "Result Code" field is
  **`custom_12`**, so the button is `https://biglogodeals.vercel.app/result?r={{ custom_12 }}` (confirm in the test send).
- If the field stores the **full URL**: use `{{custom_N}}` as the button link.

## 5. Test before launch

1. Use a **real, non-admin** address you can read (Kajabi checks deliverability and may send double opt-in). Do not
   use an admin/owner account; use a Gmail account and an Outlook account.
2. Take the quiz on the live site (or a preview with the env vars set) and finish with that address.
3. In Kajabi → People, open the contact and check: all 11 fields + the result-code field are filled, "All Quiz Takers"
   and the right **Segment** tag are on it, and nothing is duplicated.
4. Check the results email in **Gmail and Outlook**: the merge tags are filled, and **clicking the link** opens
   `/result?r=…` showing the **same** result as at the end of the quiz (open it on a phone too).
   Use at least one answer set with the **longest copy** (Near Miss 3, e.g. code `1A-BABCAACW`) and check the whole
   text is stored, not cut off.
5. Retake with the same address and different answers: the fields update, and Price Line is cleared for a "Rarely" answer.
   Note that a second Segment tag is **added**, not swapped, so the old segment tag stays.
6. In Vercel → Logs for `/api/quiz-submit`, check there are no `kajabi_*` errors.

Run the mocked tests locally with `node tests/kajabi.test.mjs` (no network, no credentials).
