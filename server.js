const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser and CORS
app.use(express.json());
app.use(cors());

// Mount routers
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/bugs', require('./routes/bugRoutes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));