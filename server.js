const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const passport = require('passport');
const SteamStrategy = require('passport-steam').Strategy;
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Настройка SQLite через Sequelize
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, 'database.sqlite'),
    logging: false
});

// Модели данных
const User = sequelize.define('User', {
    steamid: { type: DataTypes.STRING, unique: true },
    nickname: DataTypes.STRING,
    avatar: DataTypes.STRING,
    role: { type: DataTypes.STRING, defaultValue: 'user' },
    balance: { type: DataTypes.INTEGER, defaultValue: 0 },
    whitelistStatus: { type: DataTypes.STRING, defaultValue: 'none' }
});

const Application = sequelize.define('Application', {
    steamid: DataTypes.STRING,
    charName: DataTypes.STRING,
    charAge: DataTypes.STRING,
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
    answers: { type: DataTypes.TEXT }, // Храним JSON как строку
    adminComment: DataTypes.TEXT,
    date: { type: DataTypes.DATE, defaultValue: Sequelize.NOW }
});

// Синхронизация базы данных
sequelize.sync().then(() => console.log('SQLite Database & Tables created!'));

// Passport
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findByPk(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

passport.use(new SteamStrategy({
    returnURL: `http://26.38.131.173:${PORT}/auth/steam/return`,
    realm: `http://26.38.131.173:${PORT}/`,
    apiKey: '592FF4BF80716A711934FB273DBB8B01' // Замените на ваш ключ
}, async (identifier, profile, done) => {
    try {
        let [user, created] = await User.findOrCreate({
            where: { steamid: profile.id },
            defaults: {
                nickname: profile.displayName,
                avatar: profile.photos[2].value
            }
        });
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

app.use(express.json());
app.use(session({ 
    secret: 'stalker-secret', 
    resave: false, 
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(passport.initialize());
app.use(passport.session());

// Статика
app.use(express.static(path.join(__dirname, '/')));

// Роуты
app.get('/auth/steam', passport.authenticate('steam'));
app.get('/auth/steam/return', passport.authenticate('steam', { failureRedirect: '/' }), (req, res) => {
    res.redirect('/ucp.html');
});

app.get('/api/user', (req, res) => {
    if (req.isAuthenticated()) res.json(req.user);
    else res.status(401).json({ error: 'Not authenticated' });
});

app.get('/logout', (req, res) => {
    req.logout((err) => {
        res.redirect('/');
    });
});

app.get('/api/my-application', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
        const application = await Application.findOne({ 
            where: { steamid: req.user.steamid },
            order: [['date', 'DESC']]
        });
        if (application && application.answers) {
            application.answers = JSON.parse(application.answers);
        }
        res.json(application);
    } catch (err) {
        res.status(500).json(err);
    }
});

app.post('/api/applications', async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
        const appData = { 
            ...req.body, 
            steamid: req.user.steamid,
            answers: JSON.stringify(req.body.answers) // Превращаем массив в строку для SQL
        };
        const newApp = await Application.create(appData);
        await User.update({ whitelistStatus: 'pending' }, { where: { steamid: req.user.steamid } });
        res.json(newApp);
    } catch (err) {
        res.status(500).json(err);
    }
});

app.listen(PORT, () => console.log(`Server running on http://0.0.0.0:${PORT}`));
