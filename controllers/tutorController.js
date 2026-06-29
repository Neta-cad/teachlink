const supabase = require('../config/supabase');

// Browse all tutors (public)
exports.listTutors = async (req, res) => {
  try {
    const { data: tutors, error } = await supabase
      .from('tutors')
      .select('*, users(full_name, avatar_url)')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) console.error(error);

    res.render('tutors/index', { title: 'Find a Tutor', tutors: tutors || [] });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not load tutors.');
    res.redirect('/');
  }
};

// View single tutor profile
exports.showTutor = async (req, res) => {
  try {
    const { data: tutor, error } = await supabase
      .from('tutors')
      .select('*, users(full_name, avatar_url, email, phone)')
      .eq('id', req.params.id)
      .single();

    if (error || !tutor) {
      req.flash('error_msg', 'Tutor not found.');
      return res.redirect('/tutors');
    }

    const { data: reviews } = await supabase
      .from('reviews')
      .select('*, users(full_name)')
      .eq('target_type', 'tutor')
      .eq('target_id', tutor.id)
      .order('created_at', { ascending: false });

    res.render('tutors/show', { title: tutor.users.full_name, tutor, reviews: reviews || [] });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not load tutor profile.');
    res.redirect('/tutors');
  }
};

// Show create profile form
exports.showCreateForm = async (req, res) => {
  const { data: existing } = await supabase
    .from('tutors')
    .select('id')
    .eq('user_id', req.session.user.id)
    .single();

  if (existing) {
    req.flash('error_msg', 'You already have a tutor profile.');
    return res.redirect('/dashboard');
  }

  res.render('tutors/create', { title: 'Create Tutor Profile' });
};

// Handle create profile
exports.createTutor = async (req, res) => {
  try {
    const user = req.session.user;
    const { bio, qualifications, experience_years, subjects, levels, price_per_hour, location } = req.body;

    const subjectsArray = subjects ? subjects.split(',').map(s => s.trim()).filter(Boolean) : [];
    const levelsArray = levels ? levels.split(',').map(l => l.trim()).filter(Boolean) : [];

    // Free plan: only 1 subject allowed
    const finalSubjects = user.is_pro ? subjectsArray : subjectsArray.slice(0, 1);

    const { error } = await supabase.from('tutors').insert([{
      user_id: user.id,
      bio,
      qualifications,
      experience_years: experience_years || null,
      subjects: finalSubjects,
      levels: levelsArray,
      price_per_hour: price_per_hour || null,
      location,
      contact_visible: user.is_pro
    }]);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not create profile. Please try again.');
      return res.redirect('/tutors/create');
    }

    req.flash('success_msg', 'Tutor profile created successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/tutors/create');
  }
};

// Show edit form
exports.showEditForm = async (req, res) => {
  const { data: tutor } = await supabase
    .from('tutors')
    .select('*')
    .eq('user_id', req.session.user.id)
    .single();

  if (!tutor) {
    req.flash('error_msg', 'Create your profile first.');
    return res.redirect('/tutors/create');
  }

  res.render('tutors/edit', { title: 'Edit Tutor Profile', tutor });
};

// Handle edit
exports.updateTutor = async (req, res) => {
  try {
    const user = req.session.user;
    const { bio, qualifications, experience_years, subjects, levels, price_per_hour, location } = req.body;

    const subjectsArray = subjects ? subjects.split(',').map(s => s.trim()).filter(Boolean) : [];
    const levelsArray = levels ? levels.split(',').map(l => l.trim()).filter(Boolean) : [];
    const finalSubjects = user.is_pro ? subjectsArray : subjectsArray.slice(0, 1);

    const { error } = await supabase
      .from('tutors')
      .update({
        bio,
        qualifications,
        experience_years: experience_years || null,
        subjects: finalSubjects,
        levels: levelsArray,
        price_per_hour: price_per_hour || null,
        location,
        contact_visible: user.is_pro
      })
      .eq('user_id', user.id);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not update profile.');
      return res.redirect('/tutors/edit');
    }

    req.flash('success_msg', 'Profile updated successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/tutors/edit');
  }
};