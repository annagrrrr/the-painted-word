const express = require('express');
const router = express.Router();
const Idea = require('../models/Idea');
const WriterIdea = require('../models/WriterIdea');
const Tag = require('../models/Tag');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { sendVerificationEmail } = require('../utils/mailer');
const { generateVerificationCode } = require('../utils/generatecode');
const multer = require('multer');
const path = require('path');

const jwtSecret = process.env.JWT_SECRET;

const { requireAuth } = require('../middleware/auth');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../public/uploads'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const filename = `${req.user._id}_${Date.now()}${ext}`;
        cb(null, filename);
    }
});

const upload = multer({ storage });

router.get('', async (req, res) => {
    const locals = {
        title: "Ideas website",
        description: "This is an idea-generating website"
    }
    try {
        const data = await Idea.aggregate([ { $match: { isApproved: "approved" } }, { $sample: { size: 1 } }]);
        res.render('index', { 
            locals, 
            data: data[0]
        });
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.get('/writers', async (req, res) => {
    const locals = {
        title: "Ideas website",
        description: "This is an idea-generating website"
    }
    try {
        const data = await WriterIdea.aggregate([{ $match: { isApproved: "approved" } }, { $sample: { size: 1 } }]);
        res.render('writers', { 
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

router.get('/submit', requireAuth, (req, res) => {
    res.render('submit');
});

router.post('/submit', requireAuth, async (req, res) => {
    try {
        const { idea, category, tags, type } = req.body;

        const parsedTags = JSON.parse(req.body.tags);
        const tagsArray = parsedTags.map(tag => tag.value.trim().toLowerCase());

        const author = req.user.username;
        const isAnonymous = req.body.isAnonymous === 'true';
        if (type === 'artist') {
            console.log("Received isAnonymous:", isAnonymous);
            const newIdea = new Idea({
                idea,
                category,
                tags: tagsArray,
                author,
                isAnonymous
        });

        await newIdea.save();
        } else if (type === 'writer') {
        const newWriterIdea = new WriterIdea({
            idea,
            category,
            tags: tagsArray,
            author,
            isAnonymous
        });

        await newWriterIdea.save();
        } else {
        return res.status(400).send('invalid submission type:(');
        }

        res.redirect('/submit');
    } catch (error) {
        
    }
})

router.get('/profile', requireAuth, async (req, res) => {
    try {
        const username = req.user.username;
        const artistIdeas = await Idea.find({ author: username });
        const writerIdeas = await WriterIdea.find({ author: username });
        const ideas = [...artistIdeas, ...writerIdeas];
        res.render('profile', {
            data: req.user,
            artistIdeas,
            writerIdeas,
            ideas
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('error loading profile:(');
    }
});

router.get('/u/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const user = await User.findOne({ username }).lean();
    if (!user) {
      return res.status(404).render('404', { message: 'User not found', layout: 'layouts/main' });
    }

    const artistIdeas = await Idea.find({ author: username, isApproved: 'approved' }).lean();
    const writerIdeas = await WriterIdea.find({ author: username, isApproved: 'approved' }).lean();

    res.render('public-profile', {
      data: user,
      artistIdeas,
      writerIdeas
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/random-idea-artists', async (req, res) => {
    try {
        const randomIdea = await Idea.aggregate([{ $match: { isApproved: "approved" } }, { $sample: { size: 1 } }]);
        res.json(randomIdea[0]);
    }
    catch (err) {
        res.status(500);
    }
})

router.get('/random-idea-writers', async (req, res) => {
    try {
        const randomIdea = await WriterIdea.aggregate([{ $match: { isApproved: "approved" } }, { $sample: { size: 1 } }]);
        res.json(randomIdea[0]);
    }
    catch (err) {
        res.status(500);
    }
});

router.get('/login', (req, res) => {
    res.render('login');
});

router.post('/login', async (req, res) => {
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

        if (!user.emailVerified) {
            return res.status(403).json({ message: "Please verify your email first." });
        }
        const token = jwt.sign({userId: user._id}, jwtSecret);
        res.cookie('token', token, {httpOnly: true});

        res.redirect('/submit');
    } catch (error) {
        console.log(error);
        res.status(500);
    }
});

router.post('/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const emailCode = generateVerificationCode();;

        const user = await User.create({ username, password: hashedPassword, email, emailVerified: false, emailVerificationCode: emailCode });
        console.log('Verification code stored:', user.emailVerificationCode);
        await sendVerificationEmail(email, emailCode);
        res.render('verify-form', { email, error: null });
        } catch (error) {
            if(error.code == 11000) {
                return res.status(409).json({ message: 'username already in use'});
            }
            console.log(error);
            return res.status(500);
        }
});

router.post('/verify-code', async (req, res) => {
    const { email, code } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ error: 'User not found' });
    }

    if (user.emailVerified) {
        return res.status(400).json({ message: 'Email already verified' });
    }

    if (user.emailVerificationCode !== code) {
        console.log(user.emailVerificationCode);
        console.log(code);
        return res.status(400).json({ error: 'Invalid code' });
    }

    user.emailVerified = true;
    user.emailVerificationCode = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully' });
});

router.post('/upload-avatar', requireAuth, upload.single('avatar'), async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            avatar: `/uploads/${req.file.filename}`
        });
        res.redirect('/profile');
    } catch (err) {
        console.error(err);
        res.status(500).send('Upload error');
    }
});

router.get('/filter', requireAuth, async (req, res) => {
    const { type } = req.query;
    const { username } = req.user;

    try {
        let ideas = [];
        if (type === 'artist'){
            ideas = await Idea.find({ author: username});
            ideas = ideas.map(idea => ({ ...idea.toObject(), type: 'Artist' }));
        } else if (type === 'writer') {
            ideas = await WriterIdea.find({ author: username });
            ideas = ideas.map(idea => ({ ...idea.toObject(), type: 'Writer' }));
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

module.exports = router;