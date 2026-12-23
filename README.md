# `n8n-nodes-impulsemail`

Official [n8n](https://n8n.io) community node for [ImpulseMail](https://impulsemail.io).

## Supported Operations

- **Email:** Send HTML/text email, Send saved template (`template_slug` + JSON variables), transactional & broadcast streams
- **Validation & Testing:** Pre-Send Email Validation (`POST /v1/validate`), Content & Spam Placement Test (`POST /v1/tests/placement`)
- **Domain Shield & Deliverability:** Get Domain Shield Summary, Get AI Deliverability Advisor (0–100 Health Score), List Domains, Audit Domain DNS
- **Suppressions:** List Suppressions, Add Suppression

## Install in n8n

1. Open **Settings → Community Nodes** in n8n.
2. Click **Install** and enter `n8n-nodes-impulsemail`.
3. Create an **ImpulseMail API** credential with your API key (`imk_...`) from `https://app.impulsemail.io/?imail_tab=credentials`.

## Documentation

- https://docs.impulsemail.io/
- https://impulsemail.io/integrations/n8n
- License: MIT
