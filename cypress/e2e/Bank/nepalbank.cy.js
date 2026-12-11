
import { NepalChatLocators as Nepal }
  from '../../locators/nepalChat.locators';

describe('Nepal Bank Chatbot Automation', () => {

  let chatData;

  // Load fixture
  before(() => {

    cy.fixture('nepalChatFixture').then((data) => {
      chatData = data;
    });

  });

  // Open chatbot URL
  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.visit(chatData.baseUrl, {
      failOnStatusCode: false
    });

  });

  it('TC_01 - Verify chatbot opens and answers 10 general customer questions', () => {

    // Step 1: Open chatbot
    cy.get(Nepal.chatbotButton, { timeout: 30000 })
      .should('be.visible')
      .click();

    // Step 2: Wait for chatbot details form
    cy.waitForNepalChatbot();

    // Step 3: Fill customer details
    cy.fixture('nepalChatFixture').then((data) => {

      // Replace these with test values from your fixture if required
      
cy.getNepalChatbotBody()
  .find(Nepal.fullNameInput)
  .should('be.visible')
  .type(chatData.fullName);

cy.getNepalChatbotBody()
  .find(Nepal.phoneInput)
  .should('be.visible')
  .type('9800000000');

cy.getNepalChatbotBody()
  .find(Nepal.submitButton)
  .should('be.visible')
  .click();


    });

    // Step 4: Wait for chat input
    cy.getNepalChatbotBody()
      .find(Nepal.searchInput, { timeout: 30000 })
      .should('be.visible');

    // Step 5: Send greeting
    cy.sendNepalQuestion(chatData.firstMessage);

    cy.wait(3000);

    // Step 6: Ask 10 customer questions
    cy.wrap(chatData.queryTopics).each((question, index) => {

      cy.log(`Question ${index + 1}: ${question}`);

      // Send question
      cy.sendNepalQuestion(question);

      // Wait for chatbot response area
      cy.getNepalChatbotBody()
        .find(Nepal.responseContainer, { timeout: 30000 })
        .should('be.visible');
      cy.wait(8000);

      // Check for error phrases in response
      cy.getNepalChatbotBody()
        .find(Nepal.responseContainer)
        .invoke('text')
        .then((response) => {

          const responseText = response.toLowerCase();

          const foundError = chatData.errorPhrases.find((phrase) =>
            responseText.includes(phrase.toLowerCase())
          );

          expect(
            foundError,
            `Chatbot returned an error for: ${question}`
          ).to.be.undefined;

          cy.log('Chatbot response: ' + response);

        });

    });

  });

});
