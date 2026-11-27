import 'dotenv/config';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 5000);
const app = createApp();

app.get('/', (req, res) => {
  res.status(200).send('Kapor API is running');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Kapor API is running on port ${port}`);
});