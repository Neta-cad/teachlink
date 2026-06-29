const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');

// Show register page
exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// Handle register form submission
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;

    // Basic validation
    if (!full_name || !email || !password || !role) {
      req.flash('error_msg', 'Please fill in all fields.');
      return res.redirect('/auth/register');
    }

    const validRoles = ['school', 'jobseeker', 'tutor', 'parent'];
    if (!validRoles.includes(role)) {
      req.flash('error_msg', 'Invalid role selected.');
      return res.redirect('/auth/register');
    }

    // Check if email already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      req.flash('error_msg', 'An account with this email already exists.');
      return res.redirect('/auth/register');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert new user
    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ full_name, email, password_hash, role }])
      .select()
      .single();

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Something went wrong. Please try again.');
      return res.redirect('/auth/register');
    }

    // Log the user in immediately after registering
    req.session.user = {
      id: newUser.id,
      full_name: newUser.full_name,
      email: newUser.email,
      role: newUser.role,
      is_pro: newUser.is_pro
    };

    req.flash('success_msg', 'Account created successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error. Please try again.');
    res.redirect('/auth/register');
  }
};

// Show login page
exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// Handle login form submission
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      req.flash('error_msg', 'Please enter email and password.');
      return res.redirect('/auth/login');
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      req.flash('error_msg', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      req.flash('error_msg', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      is_pro: user.is_pro
    };

    req.flash('success_msg', `Welcome back, ${user.full_name}!`);
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error. Please try again.');
    res.redirect('/auth/login');
  }
};

// Handle logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
};