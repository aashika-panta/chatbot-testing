
import { MuktinathChatLocators as Locators } from '../locators/muktinathChat.locators';

describe('Muktinath Bikas Bank Chatbot Automation', () => {

  let chatData;

  before(() => {
    cy.fixture('muktinathChatFixture').then((data) => {
      chatData = data;
    });
  });

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.visit(chatData.url);

    cy.wait(5000);

    // Open chatbot if launcher button is available
    cy.get('body').then(($body) => {

      const chatButton = $body.find(Locators.openChatBtn);

      if (chatButton.length && chatButton.is(':visible')) {
        cy.wrap(chatButton.first()).click();
        cy.wait(3000);
      }

    });

  });

  // Access chatbot iframe
  function getChatbotBody() {

    return cy.get(Locators.iframe, { timeout: 30000 })
      .should('exist')
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);

  }

  // Validate message input
  function checkMessageInput() {

    getChatbotBody().then(($body) => {

      const input = $body.find(Locators.messageInput);

      if (!input.length) {

        const availableInputs = $body
          .find('input, textarea, [contenteditable="true"]')
          .map((i, element) => {
            return (
              element.tagName +
              ' | ID: ' + element.id +
              ' | Placeholder: ' +
              element.getAttribute('placeholder')
            );
          })
          .get()
          .join('\n');

        throw new Error(
          'Message input not found.\n' +
          'Expected selector: ' + Locators.messageInput +
          '\nAvailable inputs:\n' + availableInputs
        );

      }

      cy.wrap(input.first())
        .should('be.visible')
        .and('be.enabled');

    });

  }

  // Ask Gemini-generated question
  function askGeneratedQuestion(topic, index) {

    cy.log(`TC_${String(index + 1).padStart(2, '0')}: ${topic}`);

    cy.generateQuery(topic).then((question) => {

      cy.log('Generated Question: ' + question);

      getChatbotBody().then(($body) => {

        const previousResponse = $body
          .find(Locators.botResponse)
          .text()
          .trim();

        cy.wrap($body)
          .find(Locators.messageInput)
          .should('be.visible')
          .and('be.enabled')
          .clear()
          .type(question, { delay: 40 })
          .type('{enter}');

        // Validate chatbot response
        getChatbotBody()
          .find(Locators.botResponse, { timeout: 45000 })
          .should(($answer) => {

            const answer = $answer.text().trim();

            expect(answer, 'Chatbot response').not.to.be.empty;
            expect(answer).not.to.equal(previousResponse);

          })
          .then(($answer) => {

            const answer = $answer.text().trim();
            const lowerAnswer = answer.toLowerCase();

            cy.log('Question: ' + question);
            cy.log('Answer: ' + answer);

            // Check server error messages
            const hasError = chatData.errorPhrases.some((phrase) =>
              lowerAnswer.includes(phrase.toLowerCase())
            );

            expect(
              hasError,
              'Chatbot should not return a server error'
            ).to.equal(false);

          });

      });

    });

  }

  // TC_01 - Chatbot loading
  it('TC_01 - Should load Muktinath chatbot successfully', () => {

    checkMessageInput();

  });

  // TC_02 - Gemini-generated banking questions
  it('TC_02 - Should answer Gemini-generated banking questions', () => {

    checkMessageInput();

    cy.wrap(chatData.topics).each((topic, index) => {

      askGeneratedQuestion(topic, index);

    });

  });

});
