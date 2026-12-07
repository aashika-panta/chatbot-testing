
import { LaxmiSunriseChatLocators } from '../locators/laxmisunriseChat.locators';

describe('Laxmi Sunrise Chatbot Automation', () => {

  let chatData;

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.fixture('laxmisunriseChatFixture').then((data) => {

      chatData = data;

      cy.visit(data.baseUrl, {
        failOnStatusCode: false,
        timeout: 120000,
        waitUntil: 'domcontentloaded'
      });

    });

  });


  // Get chatbot body using custom command
  const getChatbot = () => {
    return cy.getChatbotBody();
  };


  // Open chatbot
  const openChatbot = () => {

    cy.get(LaxmiSunriseChatLocators.chatbotButton, {
      timeout: 30000
    })
      .should('be.visible')
      .click();

    cy.wait(chatData.waitAfterOpen);

    cy.log('Chatbot opened successfully');

  };


  // Handle registration
  const handleRegistration = () => {

    getChatbot().then(($body) => {

      // Check Skip button
      if (
        $body.find(LaxmiSunriseChatLocators.skipButton).length > 0 &&
        $body.find(LaxmiSunriseChatLocators.skipButton).is(':visible')
      ) {

        cy.wrap($body)
          .find(LaxmiSunriseChatLocators.skipButton)
          .click();

        cy.log('Registration skipped');

      }

      // Complete registration if form appears
      else if (
        $body.find(LaxmiSunriseChatLocators.fullNameInput).length > 0
      ) {

        cy.wrap($body)
          .find(LaxmiSunriseChatLocators.fullNameInput)
          .should('be.visible')
          .type(chatData.fullName);

        cy.wrap($body)
          .find(LaxmiSunriseChatLocators.mobileEmailInput)
          .should('be.visible')
          .type(chatData.emailOrMobile);

        cy.wrap($body)
          .find(LaxmiSunriseChatLocators.submitButton)
          .should('be.visible')
          .click();

        cy.log('Registration submitted successfully');

      }

      else {

        cy.log('No registration form found');

      }

    });

    cy.wait(chatData.waitAfterFormSubmit);

    // Verify chat input
    getChatbot()
      .find(LaxmiSunriseChatLocators.messageInput, {
        timeout: 30000
      })
      .should('be.visible')
      .and('not.be.disabled');

    cy.log('Chat input is ready');

  };


  // Ask question
  const askQuestion = (question) => {

    return getChatbot()
      .find(LaxmiSunriseChatLocators.botResponse)
      .its('length')
      .then((previousCount) => {

        getChatbot()
          .find(LaxmiSunriseChatLocators.messageInput)
          .should('be.visible')
          .and('not.be.disabled')
          .clear()
          .type(question, {
            delay: chatData.typingDelay
          })
          .type('{enter}');

        cy.log('Question sent: ' + question);

        return cy.wrap(previousCount);

      });

  };


  // Check chatbot response
  const checkResponse = (testCase, previousCount) => {

    getChatbot()
      .find(LaxmiSunriseChatLocators.botResponse, {
        timeout: chatData.responseTimeout
      })
      .should(($responses) => {

        expect(
          $responses.length,
          'A new chatbot response should appear'
        ).to.be.greaterThan(previousCount);

        expect(
          $responses.last().text().trim(),
          'Chatbot response should not be empty'
        ).to.not.be.empty;

      })
      .last()
      .invoke('text')
      .then((response) => {

        const normalized = response
          .toLowerCase()
          .replace(/[^a-z0-9 ]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        cy.log('Test Case: ' + testCase.id);
        cy.log('Question: ' + testCase.question);
        cy.log('Actual Bot Response: ' + response);

        console.log(
          'Laxmi Sunrise Chatbot Response:',
          response
        );

        // Check server error phrases
        const hasError = chatData.errorPhrases.some(
          phrase => normalized.includes(phrase.toLowerCase())
        );

        expect(
          hasError,
          'Chatbot should not return a server error'
        ).to.be.false;

        // Check response relevance
        const isRelevant = testCase.expectedKeywords.some(
          keyword => normalized.includes(keyword.toLowerCase())
        );

        expect(
          isRelevant,
          'Response should contain at least one expected keyword'
        ).to.be.true;

        cy.log('Response received successfully');

      });

  };


  // Main test
  it('should open chatbot and answer all four questions', () => {

    cy.wait(3000);

    // Step 1: Open chatbot
    openChatbot();

    // Step 2: Handle registration
    handleRegistration();

    // Step 3: Ask all four questions
    chatData.testCases.forEach((testCase) => {

      cy.log('Running ' + testCase.id);

      askQuestion(testCase.question).then((previousCount) => {

        checkResponse(testCase, previousCount);

      });

    });

  });

});
