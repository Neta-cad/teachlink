const supabase = require('../config/supabase');

exports.showDashboard = async (req, res) => {
  const user = req.session.user;

  try {
    if (user.role === 'school') {
      const { data: school } = await supabase
        .from('schools')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      let jobs = [];
      if (school) {
        const { data: jobsData } = await supabase
          .from('jobs')
          .select('*')
          .eq('school_id', school.id)
          .order('created_at', { ascending: false });
        jobs = jobsData || [];
      }

      return res.render('dashboard/school', { title: 'School Dashboard', school, jobs });
    }

    if (user.role === 'tutor') {
      const { data: tutor } = await supabase
        .from('tutors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      return res.render('dashboard/tutor', { title: 'Tutor Dashboard', tutor });
    }

    if (user.role === 'jobseeker') {
      const { data: applications } = await supabase
        .from('applications')
        .select('*, jobs(title, location)')
        .eq('applicant_id', user.id)
        .order('created_at', { ascending: false });

      return res.render('dashboard/jobseeker', { title: 'My Applications', applications: applications || [] });
    }

    if (user.role === 'parent') {
      return res.render('dashboard/parent', { title: 'My Dashboard' });
    }

    if (user.role === 'admin') {
      return res.redirect('/admin');
    }

    res.redirect('/');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Something went wrong loading your dashboard.');
    res.redirect('/');
  }
};