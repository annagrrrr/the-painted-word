const jwt = require('jsonwebtoken');
const User = require('../models/User');

const jwtSecret = process.env.JWT_SECRET;

const requireAuth = async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.redirect('/login');

    try {
        const decoded = jwt.verify(token, jwtSecret);
        const user = await User.findById(decoded.userId);
        if (!user) return res.redirect('/login');
        req.user = user;
        next();
    } catch (err) {
        return res.redirect('/login');
    }
};

const requireAdmin = async (req, res, next) => {
    console.log("Admin middleware reached");
    const token = req.cookies.token;
    if (!token) return res.status(401).send('you must be logged in!!');

    try {
        const decoded = jwt.verify(token, jwtSecret);
        const user = await User.findById(decoded.userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).send('admin access only:)');
        }
        console.log("Admin passed");
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).send('invalid token..');
    }
};

module.exports = { requireAuth, requireAdmin };
