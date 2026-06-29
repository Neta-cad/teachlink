const supabase = require('../config/supabase');

// Public: list all schools
exports.listSchools = async (req, res) => {
  const { data: schools } = await supabase
    .from('schools')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  res.render('schools/index', { title: 'Schools', schools: schools || [] });
};

// Public: view single school
exports.showSchool = async (req, res) => {
  const { data: school, error } = await supabase
    .from('schools')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error || !school) {
    req.flash('error_msg', 'School not found.');
    return res.redirect('/schools');
  }

  const { data: jobs } = await supabase
    .from('jobs')
    .select('*')
    .eq('school_id', school.id)
    .eq('status', 'open');

  res.render('schools/show', { title: school.school_name, school, jobs: jobs || [] });
};

// Show create form
exports.showCreateForm = async (req, res) => {
  const { data: existing } = await supabase
    .from('schools')
    .select('id')
    .eq('owner_id', req.session.user.id)
    .single();

  if (existing) {
    req.flash('error_msg', 'You already have a school profile.');
    return res.redirect('/dashboard');
  }

  res.render('schools/create', { title: 'Create School Profile' });
};

// Handle create
exports.createSchool = async (req, res) => {
  try {
    const { school_name, description, location, address, contact_email, contact_phone } = req.body;

    const { error } = await supabase.from('schools').insert([{
      owner_id: req.session.user.id,
      school_name,
      description,
      location,
      address,
      contact_email,
      contact_phone
    }]);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not create school profile.');
      return res.redirect('/schools/create');
    }

    req.flash('success_msg', 'School profile created successfully!');
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/schools/create');
  }
};

// Show edit form
exports.showEditForm = async (req, res) => {
  const { data: school } = await supabase
    .from('schools')
    .select('*')
    .eq('owner_id', req.session.user.id)
    .single();

  if (!school) {
    req.flash('error_msg', 'Create your school profile first.');
    return res.redirect('/schools/create');
  }

  res.render('schools/edit', { title: 'Edit School Profile', school });
};

// Handle edit
exports.updateSchool = async (req, res) => {
  try {
    const { school_name, description, location, address, contact_email, contact_phone } = req.body;

    const { error } = await supabase
      .from('schools')
      .update({ school_name, description, location, address, contact_email, contact_phone })
      .eq('owner_id', req.session.user.id);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not update profile.');
      return res.redirect('/schools/edit');
    }

    req.flash('success_msg', 'School profile updated!');
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/schools/edit');
  }
};