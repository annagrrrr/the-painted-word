const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const WriterIdea = require('../models/WriterIdea');
const Tag = require('../models/Tag');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const { requireAdmin } = require('../middleware/auth');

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
        const ideas = await Idea.find({ isApproved: "pending" }).lean();
        const writerIdeas = await WriterIdea.find({ isApproved: "pending" }).lean();
        res.render('admin/submissions', { 
            locals,
            layout: adminLayout,
            ideas,
            writerIdeas
        });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.post('/submissions/:id/approve', requireAdmin, async (req, res) => {
    console.log("yoy", req.params.id);
    try {
        await Idea.findByIdAndUpdate(req.params.id, { isApproved: "approved" });
        res.redirect('/submissions');
    } catch (error) {
        console.log(error);
        res.status(500).send("Server error");
    }
});


router.post('/submissions/:id/deny', requireAdmin, async (req, res) => {
    try {
        await Idea.findByIdAndUpdate(req.params.id, { isApproved: "denied" });
        res.redirect('/submissions');
    } catch (error) {
        console.log(error);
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