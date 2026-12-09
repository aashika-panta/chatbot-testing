
import { GlobalChatLocators } from "../locators/globalChat.locators";
import { SanimaLocators } from "../locators/sanima.locators";
import { MuktinathChatLocators as Locators } from "../locators/muktinathChat.locators";
import { KumariChatLocators as Kumari } from "../locators/kumariChat.locators";
import { NepalChatLocators as Nepal } from "../locators/nepalChat.locators";

// =====================================
// REUSABLE IFRAME BODY
// =====================================

function getIframeBody(iframeLocator) {
  return cy.get(iframeLocator, { timeout: 30000 })
    .should("exist")
    .first()
    .then(($iframe) => {
      const iframeDocument = $iframe[0].contentDocument;

      expect(iframeDocument, "Iframe document").to.exist;
      expect(iframeDocument.body, "Iframe body").to.exist;

      return cy.wrap(iframeDocument.body, { log: false });
    });
}

// =====================================
// NEPAL BANK
// =====================================

Cypress.Commands.add("getNepalChatbotBody", () => {
  return getIframeBody(Nepal.iframe);
});

Cypress.Commands.add("waitForNepalChatbot", () => {
  cy.getNepalChatbotBody()
    .find(Nepal.fullNameInput, { timeout: 30000 })
    .should("be.visible");
});

Cypress.Commands.add("fillNepalChatbotDetails", (fullName, mobileEmail) => {
  cy.getNepalChatbotBody()
    .find(Nepal.fullNameInput)
    .should("be.visible")
    .type(fullName);

  cy.getNepalChatbotBody()
    .find(Nepal.mobileEmailInput)
    .should("be.visible")
    .type(mobileEmail);

  cy.getNepalChatbotBody()
    .find(Nepal.submitButton)
    .should("be.visible")
    .click();
});

Cypress.Commands.add("sendNepalQuestion", (question) => {
  cy.getNepalChatbotBody()
    .find(Nepal.searchInput, { timeout: 30000 })
    .should("exist")
    .then(($input) => {
      $input[0].value = "";
      $input[0].dispatchEvent(
        new Event("input", { bubbles: true })
      );
    });

  cy.getNepalChatbotBody()
    .find(Nepal.searchInput)
    .type(question, { force: true });

  cy.getNepalChatbotBody()
    .find(Nepal.searchInput)
    .type("{enter}", { force: true });
});

// =====================================
// KUMARI BANK
// =====================================

Cypress.Commands.add("getKumariChatbotBody", () => {
  return getIframeBody(Kumari.iframe);
});

Cypress.Commands.add("waitForKumariChatbot", () => {
  cy.getKumariChatbotBody()
    .find(Kumari.messageInput, { timeout: 30000 })
    .should("be.visible");
});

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

 // =====================================
 // MUKTINATH BANK
 // =====================================

Cypress.Commands.add("getMuktinathChatbotBody", () => {
  return getIframeBody(Locators.iframe);
});

Cypress.Commands.add("waitForMuktinathChatbot", () => {

  cy.get(Locators.iframe, { timeout: 30000 })
    .should("exist")
    .should(($iframe) => {
      const doc = $iframe[0].contentDocument;

      expect(doc, "Iframe document").to.exist;
      expect(
        doc.querySelector(".chat-window.open"),
        "Open chat window"
      ).to.exist;

      const input = doc.querySelector(Locators.messageInput);

      expect(input, "Message input").to.exist;
      expect(input.getClientRects().length).to.be.greaterThan(0);
    });

});

Cypress.Commands.add("sendMuktinathQuestion", (question) => {

  // Enter question using the React textarea value setter
  cy.get(Locators.iframe, { timeout: 30000 })
    .should("exist")
    .then(($iframe) => {

      const doc = $iframe[0].contentDocument;
      const input = doc.querySelector(Locators.messageInput);

      expect(input, "Message input").to.exist;

      const setter = Object.getOwnPropertyDescriptor(
        doc.defaultView.HTMLTextAreaElement.prototype,
        "value"
      ).set;

      setter.call(input, question);

      input.dispatchEvent(
        new doc.defaultView.Event("input", {
          bubbles: true
        })
      );

    });

  // Wait until Send button becomes enabled
  cy.get(Locators.iframe, { timeout: 30000 })
    .should(($iframe) => {

      const doc = $iframe[0].contentDocument;
      const button = doc.querySelector(Locators.sendButton);

      expect(button, "Send button").to.exist;
      expect(button.disabled, "Send button enabled").to.be.false;

    })
    .then(($iframe) => {

      const button = $iframe[0].contentDocument
        .querySelector(Locators.sendButton);

      button.click();

    });

});


// =====================================
// SANIMA BANK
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

    expect(apiKey, "Google API Key")
      .to.be.a("string")
      .and.not.be.empty;

    return cy.request({
      method: "POST",
      url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",

      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json"
      },

      body: {
        contents: [
          {
            parts: [
              {
                text: `Generate one realistic customer question about ${topic} for an insurance or banking chatbot. Return only one question. Do not provide an answer.`
              }
            ]
          }
        ]
      },

      timeout: 30000,
      failOnStatusCode: false

    }).then((response) => {

      expect(response.status, "Gemini API status").to.equal(200);

      const question =
        response.body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      expect(question, "Generated question")
        .to.be.a("string")
        .and.not.be.empty;

      cy.log("Generated question: " + question);

      return question;
    });
  });
});
