
import { MuktinathChatLocators as Locators }
  from '../../locators/muktinathChat.locators';

describe('Muktinath Chatbot Automation', () => {

  let chatData;

  before(() => {
    cy.fixture('muktinathChatFixture').then((data) => {
      chatData = data;
    });
  });

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.visit(chatData.botUrl, {
      failOnStatusCode: false
    });

  });

  // TC_01 - Verify chatbot responds to all customer questions
  it('TC_01 - Verify chatbot responds to customer questions', () => {

    cy.waitForMuktinathChatbot();

    cy.wrap(chatData.questions).each((question, index) => {

      cy.log(`Question ${index + 1}: ${question}`);

      // Capture previous conversation text
      cy.get(Locators.iframe)
        .then(($iframe) => {

          const doc = $iframe[0].contentDocument;
          const container = doc.querySelector(
            Locators.messagesContainer
          );

          expect(container, 'Messages container').to.exist;

          return container.innerText;

        })
        .then((previousText) => {

          // Send customer question
          cy.sendMuktinathQuestion(question);

          // Wait for question and chatbot response
          cy.get(Locators.iframe, {
            timeout: chatData.responseTimeout
          })
            .should(($iframe) => {

              const doc = $iframe[0].contentDocument;

              const container = doc.querySelector(
                Locators.messagesContainer
              );

              expect(container, 'Messages container').to.exist;

              const currentText = container.innerText;

              expect(
                currentText.length,
                `Chatbot response for question ${index + 1}`
              ).to.be.greaterThan(
                previousText.length + question.length
              );

            });

          // Check for server error messages
          cy.get(Locators.iframe)
            .then(($iframe) => {

              const doc = $iframe[0].contentDocument;

              const container = doc.querySelector(
                Locators.messagesContainer
              );

              const currentText = container.innerText.toLowerCase();

              const newText = currentText
                .substring(previousText.length);

              const foundError = chatData.errorPhrases.find(
                (phrase) => newText.includes(
                  phrase.toLowerCase()
                )
              );

              expect(
                foundError,
                `Server error for question: ${question}`
              ).to.be.undefined;

            });

        });

    });

  });

});
