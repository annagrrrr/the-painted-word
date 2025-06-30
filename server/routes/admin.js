const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const WriterIdea = require('../models/WriterIdea');
const Tag = require('../models/Tag');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');


const adminLayout = '../views/layouts/admin';

router.get('/admin', async (req, res) => {
    try {
        const locals = {
            title: "Ideas website - admin page",
            description: "This is an idea-generating website"
        }
        res.render('admin/index', { 
            locals,
            layout: adminLayout
        });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.post('/admin', async (req, res) => {
    try {

        const { username, password } = req.body;
        console.log(req.body);

        res.redirect('/admin');
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.post('/register', async (req, res) => {
    try {

        const { username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        try {
            const user = await User.create({ username, password: hashedPassword });
        } catch (error) {
            if(error.code == 11000) {
                return res.status(409).json({ message: 'username already in use'});
            }
            return res.status(500);
        }

        res.redirect('/admin');
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

module.exports = router;