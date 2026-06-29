const supabase = require('../config/supabase');
const uploadToSupabase = require('../utils/uploadToSupabase');

// Browse all jobs (public)
exports.listJobs = async (req, res) => {
  try {
    const { data: jobs, error } = await supabase
      .from('jobs')
      .select('*, schools(school_name, location, logo_url, is_verified)')
      .eq('status', 'open')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) console.error(error);

    res.render('jobs/index', { title: 'Job Board', jobs: jobs || [] });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not load jobs.');
    res.redirect('/');
  }
};

// View single job
exports.showJob = async (req, res) => {
  try {
    const { data: job, error } = await supabase
      .from('jobs')
      .select('*, schools(school_name, location, logo_url, is_verified, description)')
      .eq('id', req.params.id)
      .single();

    if (error || !job) {
      req.flash('error_msg', 'Job not found.');
      return res.redirect('/jobs');
    }

    // Increment view count (fire and forget)
    supabase.from('jobs').update({ views_count: (job.views_count || 0) + 1 }).eq('id', job.id);

    // Check if logged-in jobseeker already applied
    let alreadyApplied = false;
    if (req.session.user && req.session.user.role === 'jobseeker') {
      const { data: existing } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', job.id)
        .eq('applicant_id', req.session.user.id)
        .single();
      alreadyApplied = !!existing;
    }

    res.render('jobs/show', { title: job.title, job, alreadyApplied });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not load job.');
    res.redirect('/jobs');
  }
};

// Show post-job form
exports.showPostForm = (req, res) => {
  res.render('jobs/post', { title: 'Post a Job' });
};

// Handle post-job submission
exports.postJob = async (req, res) => {
  try {
    const user = req.session.user;

    // Get the user's school
    const { data: school } = await supabase
      .from('schools')
      .select('id')
      .eq('owner_id', user.id)
      .single();

    if (!school) {
      req.flash('error_msg', 'Please create your school profile first.');
      return res.redirect('/dashboard');
    }

    // Free plan limit check
    if (!user.is_pro) {
      const { data: existingJobs } = await supabase
        .from('jobs')
        .select('id')
        .eq('school_id', school.id);

      if (existingJobs && existingJobs.length >= 2) {
        req.flash('error_msg', 'Free plan allows only 2 job postings. Upgrade to Pro for unlimited jobs.');
        return res.redirect('/upgrade');
      }
    }

    const { title, description, job_type, subject, location, salary_min, salary_max } = req.body;

    const { error } = await supabase.from('jobs').insert([{
      school_id: school.id,
      title,
      description,
      job_type,
      subject,
      location,
      salary_min: salary_min || null,
      salary_max: salary_max || null
    }]);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not post job. Please try again.');
      return res.redirect('/jobs/post');
    }

    req.flash('success_msg', 'Job posted successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error. Please try again.');
    res.redirect('/jobs/post');
  }
};

// Handle job application
exports.applyToJob = async (req, res) => {
  try {
    const user = req.session.user;
    const jobId = req.params.id;

    let cv_url = null;
    if (req.file) {
      cv_url = await uploadToSupabase(req.file, 'cvs');
    }

    const { error } = await supabase.from('applications').insert([{
      job_id: jobId,
      applicant_id: user.id,
      cover_letter: req.body.cover_letter || null,
      cv_url
    }]);

    if (error) {
      if (error.code === '23505') {
        req.flash('error_msg', 'You already applied to this job.');
      } else {
        console.error(error);
        req.flash('error_msg', 'Could not submit application.');
      }
      return res.redirect(`/jobs/${jobId}`);
    }

    req.flash('success_msg', 'Application submitted successfully!');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect(`/jobs/${req.params.id}`);
  }
};