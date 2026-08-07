const express = require('express');

const app = express();
app.use(express.json());

const movies = Object.freeze([
  { id: 1, title: 'Automation Demo', rating: 'P13', available: true },
  { id: 2, title: 'Quality at the Movies', rating: 'U', available: false },
]);

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'qa-assessment-api' });
});

app.get('/api/movies', (_request, response) => {
  response.json({ count: movies.length, data: movies });
});

app.get('/api/movies/:id', (request, response) => {
  const movie = movies.find((item) => item.id === Number(request.params.id));
  if (!movie) return response.status(404).json({ error: 'Movie not found' });
  return response.json(movie);
});

app.post('/api/booking-quotes', (request, response) => {
  const { movieId, tickets } = request.body ?? {};
  if (!Number.isInteger(movieId) || !Number.isInteger(tickets) || tickets < 1 || tickets > 10) {
    return response.status(400).json({ error: 'movieId and tickets (1-10) are required' });
  }
  const movie = movies.find((item) => item.id === movieId);
  if (!movie?.available) return response.status(409).json({ error: 'Movie is unavailable' });
  const unitPrice = 18;
  return response.status(201).json({ movieId, tickets, currency: 'MYR', unitPrice, total: tickets * unitPrice });
});

app.use((_request, response) => response.status(404).json({ error: 'Route not found' }));

module.exports = { app, movies };
