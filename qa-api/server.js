const { app } = require('./app');

const port = Number(process.env.QA_API_PORT || 3001);
app.listen(port, '127.0.0.1', () => {
  console.log(`QA API listening at http://127.0.0.1:${port}`);
});
