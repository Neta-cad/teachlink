const supabase = require('../config/supabase');

// Public: browse all lessons
exports.listLessons = async (req, res) => {
  const { data: lessons } = await supabase
    .from('lessons')
    .select('*, tutors(id, users(full_name))')
    .order('created_at', { ascending: false });

  res.render('lessons/index', { title: 'Learning Hub', lessons: lessons || [] });
};

// Public: view single lesson
exports.showLesson = async (req, res) => {
  const { data: lesson, error } = await supabase
    .from('lessons')
    .select('*, tutors(id, users(full_name))')
    .eq('id', req.params.id)
    .single();

  if (error || !lesson) {
    req.flash('error_msg', 'Lesson not found.');
    return res.redirect('/lessons');
  }

  supabase.from('lessons').update({ views_count: (lesson.views_count || 0) + 1 }).eq('id', lesson.id);

  res.render('lessons/show', { title: lesson.title, lesson });
};

// Show upload form (Pro tutors only)
exports.showUploadForm = async (req, res) => {
  const user = req.session.user;

  const { data: tutor } = await supabase
    .from('tutors')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!tutor) {
    req.flash('error_msg', 'Create your tutor profile first.');
    return res.redirect('/tutors/create');
  }

  if (!user.is_pro) {
    req.flash('error_msg', 'Uploading lessons is a Pro feature. Upgrade to start sharing your videos and materials.');
    return res.redirect('/upgrade');
  }

  res.render('lessons/create', { title: 'Upload a Lesson' });
};

// Handle upload
exports.createLesson = async (req, res) => {
  try {
    const user = req.session.user;

    if (!user.is_pro) {
      req.flash('error_msg', 'Uploading lessons is a Pro feature.');
      return res.redirect('/upgrade');
    }

    const { data: tutor } = await supabase
      .from('tutors')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!tutor) {
      req.flash('error_msg', 'Create your tutor profile first.');
      return res.redirect('/tutors/create');
    }

    const { title, description, subject, video_url, material_url } = req.body;

    const { error } = await supabase.from('lessons').insert([{
      tutor_id: tutor.id,
      title,
      description,
      subject,
      video_url: video_url || null,
      material_url: material_url || null
    }]);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not upload lesson.');
      return res.redirect('/lessons/upload');
    }

    req.flash('success_msg', 'Lesson uploaded successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/lessons/upload');
  }
};