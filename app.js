require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');

const app = express();

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files (css, js, images)
app.use(express.static(path.join(__dirname, 'public')));

// Body parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Allow forms to use PUT/DELETE methods
app.use(methodOverride('_method'));

// Sessions
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Flash messages (for success/error alerts)
app.use(flash());

// Make flash messages and user session available in all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.user = req.session.user || null;
  next();
});

// Routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const jobRoutes = require('./routes/jobs');
const tutorRoutes = require('./routes/tutors');
const adminRoutes = require('./routes/admin');
const upgradeRoutes = require('./routes/upgrade');
const schoolRoutes = require('./routes/schools');

app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/jobs', jobRoutes);
app.use('/tutors', tutorRoutes);
app.use('/admin', adminRoutes);
app.use('/upgrade', upgradeRoutes);
app.use('/schools', schoolRoutes);

app.get('/', (req, res) => {
  res.render('home', { title: 'Home' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TeachLink server running on port ${PORT}`);
});