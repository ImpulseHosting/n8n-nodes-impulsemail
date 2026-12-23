"use strict";

class ImpulseMail {
  constructor() {
    this.description = {
      displayName: "ImpulseMail",
      name: "impulseMail",
      icon: "file:impulsemail.svg",
      group: ["output"],
      version: 1,
      subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
      description: "Send transactional emails, validate addresses, and inspect Domain Shield & Deliverability Advisor with ImpulseMail",
      defaults: { name: "ImpulseMail" },
      inputs: ["main"],
      outputs: ["main"],
      credentials: [{ name: "impulseMailApi", required: true }],
      properties: [
        {
          displayName: "Resource",
          name: "resource",
          type: "options",
          noDataExpression: true,
          options: [
            { name: "Email", value: "email" },
            { name: "Validation & Testing", value: "validation" },
            { name: "Domain Shield & Deliverability", value: "shield" },
            { name: "Suppression", value: "suppression" },
          ],
          default: "email",
        },
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["email"] } },
          options: [
            { name: "Send", value: "send", action: "Send an email" },
            { name: "Send Template", value: "sendTemplate", action: "Send using a saved template slug" },
          ],
          default: "send",
        },
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["validation"] } },
          options: [
            { name: "Validate Email", value: "validate", action: "Pre-send validate an email address" },
            { name: "Placement Test", value: "placement", action: "Run content & spam placement test" },
          ],
          default: "validate",
        },
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["shield"] } },
          options: [
            { name: "Get Domain Shield Summary", value: "summary", action: "Get Domain Shield DMARC & TLS-RPT summary" },
            { name: "Get Deliverability Advisor", value: "advisor", action: "Get 0-100 AI Deliverability Advisor score" },
            { name: "List Domains", value: "listDomains", action: "List sending & monitored domains" },
            { name: "Audit Domain DNS", value: "auditDomain", action: "Run 0-100 live DNS deliverability audit" },
          ],
          default: "summary",
        },
        {
          displayName: "Operation",
          name: "operation",
          type: "options",
          noDataExpression: true,
          displayOptions: { show: { resource: ["suppression"] } },
          options: [
            { name: "List Suppressions", value: "list", action: "List suppressed recipients" },
            { name: "Add Suppression", value: "add", action: "Suppress a recipient email address" },
          ],
          default: "list",
        },
        // Email parameters
        {
          displayName: "From",
          name: "from",
          type: "string",
          required: true,
          default: "",
          placeholder: "no-reply@yourdomain.com",
          displayOptions: { show: { resource: ["email"] } },
        },
        {
          displayName: "To (comma-separated)",
          name: "to",
          type: "string",
          required: true,
          default: "",
          placeholder: "customer@example.com",
          displayOptions: { show: { resource: ["email"] } },
        },
        {
          displayName: "Subject",
          name: "subject",
          type: "string",
          default: "",
          displayOptions: { show: { resource: ["email", "validation"], operation: ["send", "placement"] } },
        },
        {
          displayName: "HTML Body",
          name: "html",
          type: "string",
          typeOptions: { rows: 5 },
          default: "",
          displayOptions: { show: { resource: ["email", "validation"], operation: ["send", "placement"] } },
        },
        {
          displayName: "Text Body",
          name: "text",
          type: "string",
          typeOptions: { rows: 3 },
          default: "",
          displayOptions: { show: { resource: ["email"], operation: ["send"] } },
        },
        {
          displayName: "Template Slug",
          name: "templateSlug",
          type: "string",
          required: true,
          default: "",
          displayOptions: { show: { resource: ["email"], operation: ["sendTemplate"] } },
        },
        {
          displayName: "Template Variables (JSON)",
          name: "templateVars",
          type: "json",
          default: "{}",
          displayOptions: { show: { resource: ["email"], operation: ["sendTemplate"] } },
        },
        {
          displayName: "Stream",
          name: "stream",
          type: "options",
          options: [
            { name: "Transactional", value: "transactional" },
            { name: "Broadcast", value: "broadcast" },
          ],
          default: "transactional",
          displayOptions: { show: { resource: ["email"] } },
        },
        // Validation / Suppression email
        {
          displayName: "Email Address",
          name: "email",
          type: "string",
          required: true,
          default: "",
          displayOptions: { show: { resource: ["validation", "suppression"], operation: ["validate", "add"] } },
        },
        // Domain parameter
        {
          displayName: "Domain",
          name: "domain",
          type: "string",
          default: "",
          placeholder: "yourdomain.com",
          displayOptions: { show: { resource: ["shield"], operation: ["summary", "advisor", "auditDomain"] } },
        },
        {
          displayName: "Reason",
          name: "reason",
          type: "string",
          default: "manual",
          displayOptions: { show: { resource: ["suppression"], operation: ["add"] } },
        },
      ],
    };
  }

  async execute() {
    const items = this.getInputData();
    const returnData = [];
    const creds = await this.getCredentials("impulseMailApi");
    const baseUrl = String(creds.baseUrl || "https://api.impulsemail.io").replace(/\/+$/, "").replace(/\/v1$/i, "");

    for (let i = 0; i < items.length; i++) {
      const resource = this.getNodeParameter("resource", i);
      const operation = this.getNodeParameter("operation", i);
      let method = "GET";
      let path = "/v1/domains";
      let body;

      if (resource === "email") {
        method = "POST";
        path = "/v1/send";
        const from = String(this.getNodeParameter("from", i)).trim();
        const to = String(this.getNodeParameter("to", i)).split(",").map((s) => s.trim()).filter(Boolean);
        const stream = String(this.getNodeParameter("stream", i, "transactional"));
        if (operation === "sendTemplate") {
          const rawVars = this.getNodeParameter("templateVars", i, "{}");
          const template_vars = typeof rawVars === "string" ? JSON.parse(rawVars || "{}") : rawVars;
          body = { from, to, stream, template_slug: String(this.getNodeParameter("templateSlug", i)).trim(), template_vars };
        } else {
          body = {
            from,
            to,
            stream,
            subject: String(this.getNodeParameter("subject", i, "")),
            html: String(this.getNodeParameter("html", i, "")),
            text: String(this.getNodeParameter("text", i, "")),
          };
        }
      } else if (resource === "validation") {
        method = "POST";
        if (operation === "validate") {
          path = "/v1/validate";
          body = { email: String(this.getNodeParameter("email", i)).trim(), check_mx: true, check_suppression: true };
        } else {
          path = "/v1/tests/placement";
          body = {
            subject: String(this.getNodeParameter("subject", i, "")),
            html: String(this.getNodeParameter("html", i, "")),
            mode: "content_only",
          };
        }
      } else if (resource === "shield") {
        const domain = String(this.getNodeParameter("domain", i, "")).trim().toLowerCase();
        if (operation === "summary") {
          path = domain ? `/v1/shield/summary?domain=${encodeURIComponent(domain)}` : "/v1/shield/summary";
        } else if (operation === "advisor") {
          path = domain ? `/v1/deliverability/advisor?domain=${encodeURIComponent(domain)}` : "/v1/deliverability/advisor";
        } else if (operation === "auditDomain") {
          path = `/v1/domains/${encodeURIComponent(domain)}/audit`;
        } else {
          path = "/v1/domains";
        }
      } else if (resource === "suppression") {
        if (operation === "add") {
          method = "POST";
          path = "/v1/suppressions";
          body = {
            email: String(this.getNodeParameter("email", i)).trim(),
            reason: String(this.getNodeParameter("reason", i, "manual")),
          };
        } else {
          path = "/v1/suppressions";
        }
      }

      const response = await this.helpers.httpRequestWithAuthentication.call(this, "impulseMailApi", {
        method,
        url: `${baseUrl}${path}`,
        body,
        json: true,
      });
      returnData.push({ json: response, pairedItem: { item: i } });
    }

    return [returnData];
  }
}

module.exports = { ImpulseMail };
