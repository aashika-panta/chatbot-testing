
import { SanimaLocators } from '../../locators/sanima.locators';

describe('Sanima Bank Chatbot Automation', () => {

  let chatData;

  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.fixture('sanimaChatFixture').then((data) => {
      chatData = data;

      cy.visit(data.baseUrl, {
        failOnStatusCode: false,
        timeout: 120000,
        waitUntil: 'domcontentloaded'
      });

    });

  });


  // Get iframe body
  const getChatbot = () => {

    return cy.get(SanimaLocators.iframe, {
      timeout: 30000
    })
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);

  };


  // Open chatbot window first
  const openChatbot = () => {

    cy.log('Opening Sanima chatbot');

    cy.get('body').then(($body) => {

      const launcher = $body.find(
        SanimaLocators.chatOpenButton
      );

      if (launcher.length && launcher.is(':visible')) {

        cy.get(SanimaLocators.chatOpenButton)
          .should('be.visible')
          .click();

        cy.log('Chatbot launcher clicked');

      } else {

        cy.log('Direct chatbot page already opened');

      }

    });

    // Wait for registration form
    getChatbot()
      .find(SanimaLocators.fullNameInput, {
        timeout: 30000
      })
      .should('be.visible');

    cy.log('Chatbot registration form opened');

  };


  // Register user
  const registerUser = () => {

    getChatbot()
      .find(SanimaLocators.fullNameInput)
      .should('be.visible')
      .clear()
      .type(chatData.fullName);

    getChatbot()
      .find(SanimaLocators.mobileEmailInput)
      .should('be.visible')
      .clear()
      .type(chatData.email);

    getChatbot()
      .find(SanimaLocators.submitButton)
      .should('be.visible')
      .click();

    // Verify chat input
    getChatbot()
      .find(SanimaLocators.searchInput, {
        timeout: 30000
      })
      .should('be.visible');

    cy.log('Registration successful');
    cy.log('Chat window is ready');

  };


  // Send question
  const askQuestion = (question) => {

    getChatbot()
      .find(SanimaLocators.searchInput)
      .should('be.visible')
      .clear()
      .type(question, {
        delay: chatData.typingDelay
      })
      .type('{enter}');

  };


  // Inspect chatbot response
  const checkResponse = (testCase) => {

    cy.wait(8000);

    getChatbot().then(($body) => {

      const body = $body[0];

      console.log('QUESTION:', testCase.question);

      console.log('CHATBOT TEXT:', body.innerText);

      console.log('CHATBOT HTML:', body.innerHTML);

      const elements = body.querySelectorAll(
        'li, p, div, span, article'
      );

      elements.forEach((element, index) => {

        const text = element.innerText?.trim();

        if (text && text.length > 10) {

          console.log('ELEMENT:', index);
          console.log('TAG:', element.tagName);
          console.log('CLASS:', element.className);
          console.log('TEXT:', text);
          console.log('HTML:', element.outerHTML);

        }

      });

      cy.log(testCase.id + ' response inspection completed');

    });

  };


  // Main test
  it('should open chatbot and answer all four questions', () => {

    cy.wait(3000);

    // Step 1: Open chatbot
    openChatbot();

    // Step 2: Register user
    registerUser();

    // Step 3: Ask all four questions
    chatData.testCases.forEach((testCase) => {

      cy.log('Running ' + testCase.id);

      cy.log('Question: ' + testCase.question);

      askQuestion(testCase.question);

      checkResponse(testCase);

    });

  });

});
