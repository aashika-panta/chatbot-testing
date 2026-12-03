import { LaxmiSunriseChatLocators } from '../locators/laxmisunriseChat.locators';

describe('Laxmi Sunrise Chatbot Tests', () => {

  beforeEach(function () {
    Cypress.on('uncaught:exception', () => false);

    cy.fixture('laxmisunriseChatFixture').as('chatData').then((data) => {
      cy.visit(data.baseUrl, {
        failOnStatusCode: false,
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
    });

    // Remove navigator.webdriver so JS-based WAF challenges don't flag the session
    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'webdriver', { get: () => undefined });
    });
  });

  const getIframeBody = () => {
    return cy.get(LaxmiSunriseChatLocators.iframe)
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);
  };

  it('should interact with Laxmi Sunrise Chatbot successfully', function () {

    cy.get(LaxmiSunriseChatLocators.chatbotButton)
      .should('be.visible')
      .click();

    cy.wait(this.chatData.waitAfterOpen);

    // Skip registration form if present, otherwise proceed directly to chat
    getIframeBody().then(($body) => {
      if ($body.find(LaxmiSunriseChatLocators.skipButton).length) {
        cy.wrap($body)
          .find(LaxmiSunriseChatLocators.skipButton)
          .should('be.visible')
          .click();
      }
    });

    cy.wait(this.chatData.waitAfterFormSubmit);

    getIframeBody()
      .find(LaxmiSunriseChatLocators.messageInput, { timeout: 30000 })
      .should('be.visible')
      .and('not.be.disabled')
      .type(`${this.chatData.secondMessage}{enter}`, { delay: this.chatData.typingDelay });

    cy.wait(6000);

    getIframeBody()
      .find(LaxmiSunriseChatLocators.botResponse, { timeout: 30000 })
      .should('exist')
      .should(($el) => {
        expect($el.text().trim().length).to.be.greaterThan(0);
      })
      .invoke('text')
      .then(function (botText) {
        const normalized = botText.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

        cy.log('Bot Response:', normalized);

        const errorPhrases = this.chatData.errorPhrases;
        const isErrorResponse = errorPhrases.some(phrase =>
          normalized.includes(phrase.toLowerCase())
        );
        expect(
          isErrorResponse,
          `Bot returned a server error. Detected in: "${normalized}"`
        ).to.be.false;

        const expectedKeywords = this.chatData.expectedSecondQueryKeywords;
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
