
import { MuktinathChatLocators as Locators }
  from '../locators/muktinathChat.locators';

describe('Muktinath Chatbot Automation', () => {

  let chatData;

  before(() => {

    cy.fixture('muktinathChatFixture').then((data) => {
      chatData = data;
    });

  });

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.visit('https://muktinath.palmchatbot.com/bot/', {
      failOnStatusCode: false
    });

  });

 


  // TC_01 - Verify chatbot responds to customer questions
  it('TC_01 - Verify chatbot responds to customer questions', () => {

    cy.getMuktinathChatbotBody()
      .find(Locators.messagesContainer, { timeout: 30000 })
      .should('exist');

    cy.wrap(chatData.questions).each((question, index) => {

      cy.log(`Question ${index + 1}: ${question}`);

      // Capture conversation before sending question
      cy.getMuktinathChatbotBody()
        .find(Locators.messagesContainer)
        .invoke('text')
        .then((previousText) => {

          const previousLength = previousText.length;

          // Enter and send question
          cy.sendMuktinathQuestion(question);

          // Wait until a response is added to the conversation
          cy.getMuktinathChatbotBody()
            .find(Locators.messagesContainer)
            .should(($container) => {

              const currentText = $container.text();

              expect(
                currentText.length,
                `Expected a response for: ${question}`
              ).to.be.greaterThan(
                previousLength + question.length
              );

            });

          // Check the newly added conversation text for errors
          cy.getMuktinathChatbotBody()
            .find(Locators.messagesContainer)
            .invoke('text')
            .then((currentText) => {

              const newText = currentText
                .substring(previousLength)
                .toLowerCase();

              const foundError = chatData.errorPhrases.find(
                (phrase) => newText.includes(phrase.toLowerCase())
              );

              expect(
                foundError,
                `Server error found for question: ${question}`
              ).to.be.undefined;

            });

        });

    });

  });

});
