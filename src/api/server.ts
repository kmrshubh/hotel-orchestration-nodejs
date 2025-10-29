import express from 'express';
import bodyParser from 'body-parser';
import routes from './routes';

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use('/', routes); 

async function startServer() {
  app.listen(PORT, () => {
    console.log(`\n🏨 Hotel Offer Orchestrator API Server running on port ${PORT}`);
    console.log(`- Main Endpoint: GET http://localhost:${PORT}/api/hotels?city=delhi`);
    console.log(`- Filter Endpoint: GET http://localhost:${PORT}/api/hotels?city=delhi&minPrice=5000&maxPrice=6000`);
    console.log(`- Health Endpoint: GET http://localhost:${PORT}/health\n`);
  });
}

startServer();