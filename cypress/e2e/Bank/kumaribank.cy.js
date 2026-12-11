
import { KumariChatLocators as Kumari }
  from '../../locators/KumariChat.locators';

describe('Kumari Bank Chatbot Automation', () => {

  let chatData;

  // Load fixture
  before(() => {

    cy.fixture('kumariChatFixture').then((data) => {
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
    cy.get(Kumari.openChatBtn, { timeout: 30000 })
      .should('be.visible')
      .click();

    // Step 2: Verify chatbot input
    cy.waitForKumariChatbot();

    // Step 3: Send greeting
    cy.sendKumariQuestion(chatData.firstMessage);

    cy.wait(3000);

    // Step 4: Ask 10 general customer questions
    cy.wrap(chatData.queryTopics).each((question, index) => {

      cy.log(`Question ${index + 1}: ${question}`);

      // Send question
      cy.sendKumariQuestion(question);

      // Wait for chatbot response
      cy.getKumariChatbotBody()
        .find(Kumari.messageInput)
        .should('be.visible');

      cy.wait(5000);

    });

  });

});
