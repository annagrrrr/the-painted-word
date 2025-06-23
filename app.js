require('dotenv').config();

const express = require('express');
const expressLayout = require('express-ejs-layouts');

//const MongoStore = require('connect-mongo');

const connectDB = require('./server/config/db');

const app = express();
const PORT = 7000 || process.env.PORT;

app.use(express.static('public'));

app.use(expressLayout);
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');
connectDB();

app.use('/', require('./server/routes/main'));
app.listen(PORT, () => {
    console.log(`App listening on port ${PORT}`);
})
