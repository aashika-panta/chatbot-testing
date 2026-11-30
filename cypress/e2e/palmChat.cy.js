
import { PalmChatLocators } from '../../locators/palmChat.locators';

describe('PalmChat Chatbot Automation', () => {

  // FUNCTION 1: Access chatbot iframe
  const getIframeBody = () => {
    return cy.get(PalmChatLocators.iframe)
      .its('0.contentDocument.body')
      .should('not.be.empty')
      .then(cy.wrap);
  };


  // FUNCTION 2: Get chatbot message elements
  // Temporary selector: inspect the actual DOM before finalizing it.
  const getBotMessages = () => {
    return getIframeBody().find(
      'li.replies, li.received, .bot-message, .bot-reply'
    );
  };


  // FUNCTION 3: Send question and validate response
  const sendAndAssert = (question, expectedKeywords) => {

    getBotMessages().then(($messages) => {

      const oldCount = $messages.length;
 
      // Send question
      getIframeBody()
        .find(PalmChatLocators.firstMessageInput)
        .should('be.visible')
        .clear()
        .type(question + '{enter}', { delay: 50 });

      cy.log('Question sent: ' + question);

      // Wait for a new bot message
      cy.wrap(null).then(() => {
        return getBotMessages().should(($newMessages) => {
          expect($newMessages.length).to.be.greaterThan(oldCount);
        });
      });

      // Capture latest response
      getBotMessages()
        .last()
        .should('be.visible')
        .invoke('text')
        .should('not.be.empty')
        .then((botText) => {

          cy.log('Chatbot Response: ' + botText);

          const response = botText.toLowerCase();

          const matched = expectedKeywords.some((keyword) =>
            response.includes(keyword.toLowerCase())
          );

          expect(
            matched,
            'Expected keywords: ' + expectedKeywords.join(', ') +
            '\nActual response: ' + botText
          ).to.equal(true);

        });

    });
  };


  // BEFORE EACH TEST
  beforeEach(() => {

    Cypress.on('uncaught:exception', () => false);

    cy.fixture('palmChatFixture').then((data) => {
      cy.visit(data.baseUrl, {
        failOnStatusCode: false
      });
    });

  });


  // MAIN TEST
  it('should interact with PalmChat chatbot successfully', () => {

    cy.fixture('palmChatFixture').then((data) => {

      // STEP 1: OPEN CHATBOT
      cy.log('STEP 1: Opening chatbot');

      cy.get(PalmChatLocators.openChatBtn)
        .should('be.visible')
        .click();


      // STEP 2: SEND GREETING
      cy.log('STEP 2: Sending greeting');

      getIframeBody()
        .find(PalmChatLocators.firstMessageInput)
        .should('be.visible')
        .type(data.firstMessage + '{enter}', { delay: 50 });


      // STEP 3: VERIFY USER MESSAGE
      cy.log('STEP 3: Verify greeting');

      getIframeBody()
        .find('li.sent')
        .should('exist');


      // STEP 4: REGISTRATION
      cy.log('STEP 4: Registration');

      getIframeBody()
        .find(PalmChatLocators.fullNameInput)
        .should('be.visible')
        .type(data.fullName);

      getIframeBody()
        .find(PalmChatLocators.emailOrMobileInput)
        .should('be.visible')
        .type(data.emailOrMobile);

      getIframeBody()
        .find(PalmChatLocators.submitBtn)
        .should('be.visible')
        .click();


      // STEP 5: SELECT RANDOM TOPIC
      cy.log('STEP 5: Select random topic');

      const randomIndex = Math.floor(
        Math.random() * data.queryTopics.length
      );

      const selectedTopic = data.queryTopics[randomIndex];

      cy.log('Selected Topic: ' + selectedTopic.topic);


      // STEP 6: GENERATE GEMINI QUESTION
      cy.log('STEP 6: Generate question using Gemini');

      cy.generateQuery(selectedTopic.topic).then((question) => {

        cy.log('Generated Question: ' + question);


        // STEP 7: SEND QUESTION AND VALIDATE
        cy.log('STEP 7: Send question to chatbot');

        sendAndAssert(
          question,
          selectedTopic.expectedKeywords
        );

      });

    });

  });

});
