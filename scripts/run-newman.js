const newman = require('newman');
const path = require('node:path');
const { app } = require('../qa-api/app');

const server = app.listen(3001, '127.0.0.1', () => {
  newman.run({
    collection: path.resolve('postman/QA-Assessment.postman_collection.json'),
    environment: path.resolve('postman/Local.postman_environment.json'),
    reporters: ['cli', 'junit'],
    reporter: { junit: { export: 'test-results/newman-results.xml' } },
  }, (error, summary) => {
    server.close();
    if (error || summary.run.failures.length) process.exitCode = 1;
  });
});
