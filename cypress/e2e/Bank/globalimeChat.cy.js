
import { GlobalChatLocators } from '../../locators/globalChat.locators';

describe('Global IME Chatbot Automation', () => {

  let chatData;

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.fixture('globalChatFixture').then((data) => {
      chatData = data;

      cy.visit(data.baseUrl, {
        failOnStatusCode: false
      });
    });

  });

  // Get iframe body
  const getChatbot = () => {
    return cy.getGlobalChatbotBody();
  };

  // Open chatbot
  const openChatbot = () => {

    cy.get(GlobalChatLocators.openChatButton)
      .should('be.visible')
      .click();

    getChatbot()
      .find(GlobalChatLocators.messageInput)
      .should('be.visible');

  };

  // Send question
  const askQuestion = (question) => {

    getChatbot()
      .find(GlobalChatLocators.messageInput)
      .should('be.visible')
      .clear()
      .type(question, {
        delay: chatData.typingDelay
      })
      .type('{enter}');

  };

  // Wait for and read response
  const checkResponse = (testCase) => {

    cy.wait(5000);

    getChatbot()
      .find(GlobalChatLocators.botResponse, {
        timeout: chatData.responseTimeout
      })
      .should('exist')
      .last()
      .invoke('text')
      .should('not.be.empty')
      .then((response) => {

        cy.log('Question: ' + testCase.question);
        cy.log('Actual Bot Response: ' + response);

        const normalized = response.toLowerCase();

        // Check error phrases
        const hasError = chatData.errorPhrases.some(
          phrase => normalized.includes(phrase.toLowerCase())
        );

        expect(hasError, 'Server error check').to.be.false;

        // Print response for manual relevance checking
        cy.log('Response received successfully');

      });

  };

  // Main test
  it('should open chatbot and answer four questions', () => {

    cy.wait(3000);

    openChatbot();

    chatData.testCases.forEach((testCase) => {

      cy.log('Running ' + testCase.id);

      askQuestion(testCase.question);

      checkResponse(testCase);

    });

  });

});
