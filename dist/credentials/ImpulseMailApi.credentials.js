"use strict";

class ImpulseMailApi {
  constructor() {
    this.name = "impulseMailApi";
    this.displayName = "ImpulseMail API";
    this.documentationUrl = "https://docs.impulsemail.io/developers/api-reference";
    this.properties = [
      {
        displayName: "API Key",
        name: "apiKey",
        type: "string",
        typeOptions: { password: true },
        default: "",
        required: true,
        description: "ImpulseMail API key (imk_...) from app.impulsemail.io → API & SMTP",
      },
      {
        displayName: "API Base URL",
        name: "baseUrl",
        type: "string",
        default: "https://api.impulsemail.io",
        description: "Base URL for the ImpulseMail REST API (override for self-hosted white-label installs)",
      },
    ];
    this.authenticate = {
      type: "generic",
      properties: {
        headers: {
          Authorization: "=Bearer {{$credentials.apiKey}}",
          Accept: "application/json",
        },
      },
    };
    this.test = {
      request: {
        baseURL: "={{$credentials.baseUrl}}",
        url: "/v1/domains",
        method: "GET",
      },
    };
  }
}

module.exports = { ImpulseMailApi };
