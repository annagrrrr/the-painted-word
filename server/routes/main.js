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
        const data = await Idea.aggregate([{ $sample: { size: 1 } }]);
        res.render('index', { 
            locals, 
            data: data[0]
        });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.get('/about', (req, res) => {
    res.render('about');
});

router.get('/random-idea-artists', async (req, res) => {
    try {
        const randomIdea = await Idea.aggregate([{ $sample: { size: 1 } }]);
        res.json(randomIdea[0]);
    }
    catch (err) {
        res.status(500);
    }
})

module.exports = router;