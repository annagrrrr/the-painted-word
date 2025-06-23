const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const Tag = require('../models/Tag');

router.get('', async (req, res) => {
    const locals = {
        title: "Ideas website",
        description: "This is an idea-generating website"
    }

    try {
        const data = await Idea.find();
        res.render('index', { locals, data });
    } catch (error) {
        console.log(error);
    }
});

router.get('/about', (req, res) => {
    res.render('about');
});


module.exports = router;