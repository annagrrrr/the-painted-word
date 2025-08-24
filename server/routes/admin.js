const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const WriterIdea = require('../models/WriterIdea');
const Tag = require('../models/Tag');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const { requireAdmin, requireAuth } = require('../middleware/auth');

const adminLayout = '../views/layouts/admin';

const jwtSecret = process.env.JWT_SECRET;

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
        
        const user = await User.findOne( { username } );
        if (!user) {
            return res.status(401).json( { message: "invalid credentials" } );
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if(!isPasswordValid) {
            return res.status(401).json( { message: "invalid credentials" } );
        }

        const token = jwt.sign({userId: user._id}, jwtSecret);
        res.cookie('token', token, {httpOnly: true});

        res.redirect('/submissions');
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.get('/submissions', requireAdmin, async (req, res) => {
    try {
        const locals = {
            title: "Ideas website - admin page",
            description: "This is an idea-generating website"
        }
        const artistIdeas = await Idea.find({ isApproved: "pending" }).lean();
        const writerIdeas = await WriterIdea.find({ isApproved: "pending" }).lean();
        const ideas = [...artistIdeas, ...writerIdeas];
        res.render('admin/submissions', { 
            locals,
            layout: adminLayout,
            artistIdeas,
            writerIdeas,
            ideas
        });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.post('/update-description', requireAuth, async (req, res) => {
    try {

        const { description } = req.body;
        const userId = req.user._id;

        await User.findByIdAndUpdate(userId, { description });
        res.status(200).json({ message: 'Description updated' });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.get('/filtersubmissions', requireAdmin, async (req, res) => {
    const { type } = req.query;
    const { username } = req.user;

    try {
        let ideas = [];
        if (type === 'artist'){
            ideas = await Idea.find({ author: username});
            ideas = ideas.map(idea => ({ ...idea.toObject(), type: 'Artist', isApproved: "pending" }));
        } else if (type === 'writer') {
            ideas = await WriterIdea.find({ author: username });
            ideas = ideas.map(idea => ({ ...idea.toObject(), type: 'Writer', isApproved: "pending" }));
        } else {
            const artistIdeas = await Idea.find({ author: username });
            const writerIdeas = await WriterIdea.find({ author: username });

            ideas = [
                ...artistIdeas.map(idea => ({ ...idea.toObject(), type: 'Artist' })),
                ...writerIdeas.map(idea => ({ ...idea.toObject(), type: 'Writer' }))
            ];
        }

        res.json(ideas);
    } catch (error) {
        console.error(error);
    }
});

router.post('/submissions/:id/deny', requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;

        let idea = await Idea.findById(id);
        if (!idea) {
            idea = await WriterIdea.findById(id);
            if (!idea) {
                console.log("Idea not found in either model");
                return res.status(404).send("Idea not found");
            } else {
                await WriterIdea.findByIdAndUpdate(id, { isApproved: "denied" });
            }
        } else {
            await Idea.findByIdAndUpdate(id, { isApproved: "denied" });
        }

        res.redirect('/submissions');
    } catch (error) {
        console.error(error);
        res.status(500).send("Server error");
    }
});

router.post('/submissions/:id/approve', requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;

        let idea = await Idea.findById(id);
        if (!idea) {
            idea = await WriterIdea.findById(id);
            if (!idea) {
                console.log("Idea not found in either model");
                return res.status(404).send("Idea not found");
            } else {
                await WriterIdea.findByIdAndUpdate(id, { isApproved: "approved" });
            }
        } else {
            await Idea.findByIdAndUpdate(id, { isApproved: "approved" });
        }

        res.redirect('/submissions');
    } catch (error) {
        console.error(error);
        res.status(500).send("Server error");
    }
});

router.get('/userlist', requireAdmin, async (req, res) => {
    try {
        const users = await User.find({})
            .sort({ createdAt: -1 })
            .limit(30);

        res.render('admin/userlist', {
            layout: adminLayout,
            users
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Server error");
    }
});

// router.post('/register', async (req, res) => {
//     try {

//         const { username, password } = req.body;
//         const hashedPassword = await bcrypt.hash(password, 10);

//         try {
//             const user = await User.create({ username, password: hashedPassword });
//         } catch (error) {
//             if(error.code == 11000) {
//                 return res.status(409).json({ message: 'username already in use'});
//             }
//             return res.status(500);
//         }

//         res.redirect('/admin');
//     } catch (error) {
//         console.log(error);
//         res.status(500);
//     }
// });

module.exports = router;