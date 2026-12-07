
import { GlobalChatLocators } from '../locators/globalChat.locators';

import { SanimaLocators } from '../locators/sanima.locators';

import { LaxmiSunriseChatLocators } from '../locators/laxmisunriseChat.locators';

import { MuktinathChatLocators } from '../locators/muktinathChat.locators';

// Get chatbot iframe body
Cypress.Commands.add('getChatbotBody', () => {

  return cy.get(MuktinathChatLocators.iframe, {
    timeout: 30000
  })
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then(cy.wrap);

});


Cypress.Commands.add('getMuktinathChatbotBody', () => {

  return cy.get('#chatbot-iframe iframe', {
    timeout: 30000
  })
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then(cy.wrap);

});

Cypress.Commands.add('generateQuery', (topic) => {

  return cy.env(['GOOGLE_API_KEY']).then((env) => {

    const apiKey = env.GOOGLE_API_KEY;

    expect(apiKey).to.be.a('string').and.not.be.empty;

    return cy.request({

      method: 'POST',

      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',

      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json'
      },

      body: {
        contents: [{
          parts: [{
            text: `Generate one realistic customer question about ${topic} for Muktinath Bikas Bank. Return only the question.`
          }]
        }]
      },

      timeout: 30000,
      failOnStatusCode: false

    }).then((response) => {

      expect(response.status).to.equal(200);

      const question =
        response.body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      expect(question).to.be.a('string').and.not.be.empty;

      cy.log('Generated question: ' + question);

      return question;

    });

  });

});

// Get chatbot iframe body
Cypress.Commands.add('getChatbotBody', () => {

  return cy.get(LaxmiSunriseChatLocators.iframe, {
    timeout: 30000
  })
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then(cy.wrap);

});

// Get Sanima iframe body
Cypress.Commands.add('getSanimaChatbotBody', () => {

  return cy.get(SanimaLocators.iframe, {
    timeout: 30000
  })
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then(cy.wrap);

});

// =====================================
// GLOBAL IME COMMANDS
// =====================================

Cypress.Commands.add('getChatbotBody', () => {
  return cy.get(GlobalChatLocators.iframe, {
    timeout: 30000
  })
    .its('0.contentDocument.body')
    .should('not.be.empty')
    .then(cy.wrap);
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
        contents: [{
          parts: [{
            text: `Generate one simple customer question about ${topic}. Return only the question. Do not provide an answer.`
          }]
        }]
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

