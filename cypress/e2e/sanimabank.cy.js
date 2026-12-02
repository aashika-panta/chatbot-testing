
import { SanimaLocators } from '../locators/sanima.locators';

describe('Sanima Bank Chatbot Automation', () => {

  beforeEach(() => {
    Cypress.on('uncaught:exception', () => false);

    cy.fixture('sanimaChatFixture').as('chatData');

    cy.visit('https://www.sanimabank.com/', {
      failOnStatusCode: false
    });
  });

  // FUNCTION 1: Access chatbot iframe
  const getIframeBody = () => {
    return cy.get(SanimaLocators.iframe, {
      timeout: 20000
    })
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);
  };

  // FUNCTION 2: Open chatbot
  const openChatbot = () => {
    cy.get(SanimaLocators.chatOpenButton, {
      timeout: 20000
    })
      .should('be.visible')
      .click();
  };

  // FUNCTION 3: Fill registration form
  const fillRegistrationForm = (data) => {
    getIframeBody()
      .find(SanimaLocators.fullNameInput)
      .should('be.visible')
      .clear()
      .type(data.fullName);

    getIframeBody()
      .find(SanimaLocators.mobileEmailInput)
      .should('be.visible')
      .clear()
      .type(data.email);

    getIframeBody()
      .find(SanimaLocators.submitButton)
      .should('be.visible')
      .click();
  };

  // FUNCTION 4: Get chatbot input
  const getChatInput = () => {
    return getIframeBody()
      .find(SanimaLocators.searchInput, {
        timeout: 15000
      })
      .should('be.visible');
  };

  // FUNCTION 5: Send chatbot question
  const sendQuestion = (question, typingDelay) => {
    getChatInput()
      .clear()
      .type(question, {
        delay: typingDelay
      })
      .type('{enter}');
  };

  // FUNCTION 6: Wait for a new bot response
  const waitForBotResponse = (countBefore, timeout) => {
    return getIframeBody()
      .find(SanimaLocators.receivedMessage, {
        timeout
      })
      .should(($messages) => {
        expect($messages.length).to.be.greaterThan(countBefore);
      })
      .last()
      .should('be.visible')
      .invoke('text')
      .should('not.be.empty');
  };

  // FUNCTION 7: Validate chatbot response
  const validateResponse = (botText, selectedQuery, data) => {
    const normalized = botText
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    cy.log('Bot Response: ' + normalized);

    const hasError = data.errorPhrases.some((phrase) =>
      normalized.includes(phrase.toLowerCase())
    );

    expect(
      hasError,
      `Bot returned an error: ${normalized}`
    ).to.be.false;

    const isRelevant = selectedQuery.expectedKeywords.every((keyword) =>
      normalized.includes(keyword.toLowerCase())
    );

    expect(
      isRelevant,
      `Question: ${selectedQuery.question}
Expected keywords: ${selectedQuery.expectedKeywords.join(', ')}
Actual response: ${normalized}`
    ).to.be.true;
  };

  // FUNCTION 8: Get current received message count
  const getResponseCount = () => {
    return getIframeBody()
      .find(SanimaLocators.receivedMessage)
      .its('length');
  };

  // MAIN TEST
  it('should register and validate all chatbot questions', function () {

    openChatbot();

    cy.wait(this.chatData.waitAfterOpen);

    fillRegistrationForm(this.chatData);

    cy.wait(this.chatData.waitAfterFormSubmit);

    this.chatData.queries.forEach((selectedQuery, index) => {

      cy.log(`Testing Question ${index + 1}: ${selectedQuery.question}`);

      getResponseCount().then((countBefore) => {

        sendQuestion(
          selectedQuery.question,
          this.chatData.typingDelay
        );

        waitForBotResponse(
          countBefore,
          this.chatData.responseTimeout
        ).then((botText) => {

          validateResponse(
            botText,
            selectedQuery,
            this.chatData
          );

        });

      });
    });
  });

});
