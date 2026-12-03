
import { GlobalChatLocators } from '../locators/globalChat.locators';

describe('Global IME Chatbot Tests', () => {

  beforeEach(function () {
    Cypress.on('uncaught:exception', () => false);

    cy.fixture('globalChatFixture').as('chatData').then((data) => {
      cy.visit(data.baseUrl, {
        failOnStatusCode: false,
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
    });
  });

  const getIframeBody = () => {
    return cy.get(GlobalChatLocators.iframe)
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);
  };

  it('should interact with Global IME Chatbot successfully', function () {

    cy.wait(this.chatData.waitAfterOpen);

    getIframeBody()
      .find(GlobalChatLocators.messageInput, { timeout: 30000 })
      .should('be.visible')
      .and('not.be.disabled')
      .type(`${this.chatData.firstMessage}{enter}`, {
        delay: this.chatData.typingDelay
      });

    cy.wait(6000);

    getIframeBody()
      .find(GlobalChatLocators.botResponse, { timeout: 30000 })
      .should('exist')
      .should(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0);
      })
      .invoke('text')
      .then(function (botText) {

        const normalized = botText
          .toLowerCase()
          .replace(/[^a-z0-9 ]/g, ' ');

        cy.log('Bot Response:', normalized);

        // Check error phrases
        const errorPhrases = this.chatData.errorPhrases;

        const isErrorResponse = errorPhrases.some(phrase =>
          normalized.includes(phrase.toLowerCase())
        );

        expect(
          isErrorResponse,
          `Bot returned a server error. Detected in: "${normalized}"`
        ).to.be.false;

        // Check expected keywords
        const expectedKeywords = this.chatData.expectedFirstQueryKeywords;

        const isRelevant = expectedKeywords.some(keyword =>
          normalized.includes(keyword.toLowerCase())
        );

        cy.log('Expected Keywords:', expectedKeywords);

        expect(
          isRelevant,
          `Bot response should match one of: ${expectedKeywords.join(', ')}`
        ).to.be.true;

      }.bind(this));

  });

});
