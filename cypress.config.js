
require('dotenv').config();

const { defineConfig } = require('cypress');

module.exports = defineConfig({

  video: false,

  chromeWebSecurity: false,

  reporter: 'cypress-mochawesome-reporter',

  reporterOptions: {
    reportDir: 'cypress/reports/html',
    charts: true,
    embeddedScreenshots: true,
    saveAllAttempts: false
  },

  e2e: {

    defaultCommandTimeout: 10000,

    setupNodeEvents(on, config) {

      config.env.GOOGLE_API_KEY =
        process.env.GOOGLE_API_KEY;

      require('cypress-mochawesome-reporter/plugin')(on);

      return config;

    }

  }

});
