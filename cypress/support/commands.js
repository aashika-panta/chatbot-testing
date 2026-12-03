// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//

import { GlobalChatLocators } from '../locators/globalChat.locators';

Cypress.Commands.add('openGlobalChatbot', () => {

  cy.get(GlobalChatLocators.openChatBtn)
    .should('be.visible')
    .click();

});

Cypress.Commands.add('sendBankQuestion', (question) => {

  cy.get(GlobalChatLocators.messageInput)
    .should('be.visible')
    .clear()
    .type(question);

  cy.get(GlobalChatLocators.sendButton)
    .should('be.visible')
    .click();

});


Cypress.Commands.add('generateQuery', (topic) => {

  return cy.env(['GOOGLE_API_KEY']).then((env) => {

    const apiKey = env.GOOGLE_API_KEY;

    expect(apiKey, 'Google API key')
      .to.be.a('string')
      .and.not.be.empty;

    return cy.request({
      method: 'POST',

      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',

      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json'
      },

      body: {
        contents: [
          {
            parts: [
              {
                text: `Generate one simple customer question about ${topic}. Return only the question. Do not provide an answer.`
              }
            ]
          }
        ]
      },

      failOnStatusCode: false,
      timeout: 30000

    }).then((response) => {

      expect(response.status).to.equal(200);

      const question =
        response.body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      expect(question, 'Gemini generated question')
        .to.be.a('string')
        .and.not.be.empty;

      return cy.log('Gemini generated: ' + question)
        .then(() => question);

    });
  });
});
 
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })