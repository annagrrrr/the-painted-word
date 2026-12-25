require('dotenv').config();

const express = require('express');
const expressLayout = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const User = require('./server/models/User');
const jwt = require('jsonwebtoken');
const jwtSecret = process.env.JWT_SECRET;


const connectDB = require('./server/config/db');

const app = express();
const PORT = process.env.PORT || 7000;

app.use(express.static('public'));


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(async (req, res, next) => {
    const token = req.cookies.token;

    if (token) {
        try {
            const decoded = jwt.verify(token, jwtSecret);
            const user = await User.findById(decoded.userId);
            if (user) {
                res.locals.username = user.username;
                res.locals.avatar = user.avatar || '/img/person-icon.svg';
                res.locals._id = user._id;
                return next();
            }
        } catch (err) {
            // res.locals.username = 'Guest';
            // res.locals.avatar = '/img/person-icon.svg';
        }
    }
    res.locals.data = {
        username: 'Guest',
        avatar: '/images/default-avatar.png'
    };
    next();
});
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    // cookie: { maxAge: new Date ( Date.now() + (3600000) ) }
}));

app.use(expressLayout);
app.set('layout', './layouts/main');
app.set('view engine', 'ejs');
connectDB();

app.use('/', require('./server/routes/main'));
app.use('/', require('./server/routes/admin'));

app.listen(PORT, () => {
    console.log(`App listening on port ${PORT}`);
})
