import { GlobalChatLocators } from "../locators/globalChat.locators";
import { SanimaLocators } from "../locators/sanima.locators";
import { LaxmiSunriseChatLocators } from "../locators/laxmisunriseChat.locators";

import { MuktinathChatLocators as Locators } from "../locators/muktinathChat.locators";

import { KumariChatLocators as Kumari } from "../locators/kumariChat.locators";

// Get Kumari chatbot iframe body
Cypress.Commands.add("getKumariChatbotBody", () => {
  return cy
    .get(Kumari.iframe, { timeout: 30000 })
    .should("exist")
    .its("0.contentDocument.body")
    .should("not.be.empty")
    .then((body) => cy.wrap(body));
});

// Wait for Kumari chatbot
Cypress.Commands.add("waitForKumariChatbot", () => {
  cy.getKumariChatbotBody()
    .find(Kumari.messageInput, { timeout: 30000 })
    .should("be.visible");
});

// Send question to Kumari chatbot
Cypress.Commands.add("sendKumariQuestion", (question) => {
  cy.getKumariChatbotBody().then(($body) => {
    cy.wrap($body)
      .find(Kumari.messageInput)
      .should("be.visible")
      .clear()
      .type(question)
      .type("{enter}");
  });
});

Cypress.Commands.add("getMuktinathChatbotBody", () => {
  return cy
    .get(Locators.iframe, { timeout: 30000 })
    .should("exist")
    .its("0.contentDocument.body")
    .should("not.be.empty")
    .then((body) => {
      return cy.wrap(body);
    });
});
// Check whether chatbot has loaded
Cypress.Commands.add("waitForMuktinathChatbot", () => {
  cy.getMuktinathChatbotBody()
    .find(Locators.messagesContainer, { timeout: 30000 })
    .should("exist");

  cy.getMuktinathChatbotBody()
    .find(Locators.messageInput, { timeout: 30000 })
    .should("exist");
});

// Send a customer question
Cypress.Commands.add("sendMuktinathQuestion", (question) => {
  cy.getMuktinathChatbotBody().then(($body) => {
    cy.wrap($body).find(Locators.messageInput).clear().type(question);

    cy.wrap($body).find(Locators.sendButton).should("be.enabled").click();
  });
});

// =====================================
// REUSABLE IFRAME BODY
// =====================================

function getIframeBody(iframeLocator) {
  return cy
    .get(iframeLocator, { timeout: 30000 })
    .should("exist")
    .its("0.contentDocument")
    .should("exist")
    .its("body")
    .should("not.be.empty")
    .then((body) => cy.wrap(body));
}

// =====================================
// LAXMI SUNRISE
// =====================================

Cypress.Commands.add("getLaxmiChatbotBody", () => {
  return getIframeBody(LaxmiSunriseChatLocators.iframe);
});

// =====================================
// SANIMA
// =====================================

Cypress.Commands.add("getSanimaChatbotBody", () => {
  return getIframeBody(SanimaLocators.iframe);
});

// =====================================
// GLOBAL IME
// =====================================

Cypress.Commands.add("getGlobalChatbotBody", () => {
  return getIframeBody(GlobalChatLocators.iframe);
});

// =====================================
// GEMINI AI QUESTION GENERATOR
// =====================================

Cypress.Commands.add("generateQuery", (topic) => {
  return cy.env(["GOOGLE_API_KEY"]).then((env) => {
    const apiKey = env.GOOGLE_API_KEY;

    expect(apiKey, "Google API Key").to.be.a("string").and.not.be.empty;

    return cy
      .request({
        method: "POST",

        url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",

        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },

        body: {
          contents: [
            {
              parts: [
                {
                  text: `Generate one realistic customer question about ${topic} for an insurance or banking chatbot. Return only one question. Do not provide an answer.`,
                },
              ],
            },
          ],
        },

        timeout: 30000,
        failOnStatusCode: false,
      })
      .then((response) => {
        expect(response.status, "Gemini API status").to.equal(200);

        const question =
          response.body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        expect(question, "Generated question").to.be.a("string").and.not.be
          .empty;

        cy.log("Generated question: " + question);

        return question;
      });
  });
});
