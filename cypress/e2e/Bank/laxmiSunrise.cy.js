
import {
  LaxmiSunriseLocators as Laxmi
} from '../../locators/laxmiSunrise.locators';

describe('Laxmi Sunrise Bank Chatbot Automation', () => {

  let chatData;

  before(() => {
    cy.fixture('laxmiSunriseFixture').then((data) => {
      chatData = data;
    });
  });

  beforeEach(() => {
    Cypress.on('uncaught:exception', () => false);

    cy.visit('https://www.laxmisunrise.com/', {
      failOnStatusCode: false
    });

    cy.get(Laxmi.openChatBtn, { timeout: 30000 })
      .should('be.visible')
      .click();

    cy.get(Laxmi.iframe, { timeout: 30000 })
      .should('exist');
  });

  it('TC_01 - Verify chatbot answers 10 general banking questions', () => {

    cy.getLaxmiChatbotBody()
      .find(Laxmi.messageInput)
      .should('be.visible');

    cy.wrap(chatData.questions).each((question, index) => {

      cy.log(`Question ${index + 1}: ${question}`);

      // Count previous chatbot responses.
      cy.getLaxmiChatbotBody()
        .find(Laxmi.responseContainer)
        .its('length')
        .then((previousCount) => {

          // Send question.
          cy.sendLaxmiQuestion(question);

          // Wait until a new response appears.
          cy.getLaxmiChatbotBody()
            .find(Laxmi.responseContainer, {
              timeout: 60000
            })
            .should(($responses) => {
              expect($responses.length)
                .to.be.greaterThan(previousCount);

              const response = $responses.last()
                .find('#utterPara')
                .text()
                .trim();

              expect(response).not.to.be.empty;
            });

          // Capture the latest response.
          cy.getLaxmiChatbotBody()
            .find(Laxmi.responseContainer)
            .last()
            .find(Laxmi.responseText)
            .invoke('text')
            .then((response) => {

              const responseText = response.trim();

              cy.log(`Response ${index + 1}: ${responseText}`);

              const foundError = chatData.errorPhrases.find(
                (phrase) =>
                  responseText.toLowerCase()
                    .includes(phrase.toLowerCase())
              );

              expect(
                foundError,
                `Chatbot error for: ${question}`
              ).to.be.undefined;

            });

        });

    });

  });

});
