const supabase = require('../config/supabase');

// Admin overview
exports.showOverview = async (req, res) => {
  try {
    const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: jobCount } = await supabase.from('jobs').select('*', { count: 'exact', head: true });
    const { count: tutorCount } = await supabase.from('tutors').select('*', { count: 'exact', head: true });
    const { count: pendingPayments } = await supabase.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'pending');
    const { count: openReports } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'open');

    res.render('admin/index', {
      title: 'Admin Dashboard',
      stats: {
        userCount: userCount || 0,
        jobCount: jobCount || 0,
        tutorCount: tutorCount || 0,
        pendingPayments: pendingPayments || 0,
        openReports: openReports || 0
      }
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not load admin overview.');
    res.redirect('/');
  }
};

// List all users
exports.listUsers = async (req, res) => {
  const { data: users } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  res.render('admin/users', { title: 'Manage Users', users: users || [] });
};

// Toggle pro status manually
exports.toggleUserPro = async (req, res) => {
  const { data: u } = await supabase.from('users').select('is_pro').eq('id', req.params.id).single();
  await supabase.from('users').update({ is_pro: !u.is_pro }).eq('id', req.params.id);
  req.flash('success_msg', 'User Pro status updated.');
  res.redirect('/admin/users');
};

// Toggle verified status
exports.toggleUserVerified = async (req, res) => {
  const { data: u } = await supabase.from('users').select('is_verified').eq('id', req.params.id).single();
  await supabase.from('users').update({ is_verified: !u.is_verified }).eq('id', req.params.id);
  req.flash('success_msg', 'User verification status updated.');
  res.redirect('/admin/users');
};

// Delete user
exports.deleteUser = async (req, res) => {
  await supabase.from('users').delete().eq('id', req.params.id);
  req.flash('success_msg', 'User deleted.');
  res.redirect('/admin/users');
};

// List all jobs (moderation)
exports.listJobs = async (req, res) => {
  const { data: jobs } = await supabase
    .from('jobs')
    .select('*, schools(school_name)')
    .order('created_at', { ascending: false });

  res.render('admin/jobs', { title: 'Manage Jobs', jobs: jobs || [] });
};

// Toggle job featured
exports.toggleJobFeatured = async (req, res) => {
  const { data: j } = await supabase.from('jobs').select('is_featured').eq('id', req.params.id).single();
  await supabase.from('jobs').update({ is_featured: !j.is_featured }).eq('id', req.params.id);
  req.flash('success_msg', 'Job featured status updated.');
  res.redirect('/admin/jobs');
};

// Delete/remove a job
exports.deleteJob = async (req, res) => {
  await supabase.from('jobs').delete().eq('id', req.params.id);
  req.flash('success_msg', 'Job removed.');
  res.redirect('/admin/jobs');
};

// List pending payments
exports.listPayments = async (req, res) => {
  const { data: payments } = await supabase
    .from('payments')
    .select('*, users(full_name, email)')
    .order('created_at', { ascending: false });

  res.render('admin/payments', { title: 'Manage Payments', payments: payments || [] });
};

// Approve payment -> activate subscription + set user pro
exports.approvePayment = async (req, res) => {
  try {
    const { data: payment } = await supabase.from('payments').select('*').eq('id', req.params.id).single();
    if (!payment) {
      req.flash('error_msg', 'Payment not found.');
      return res.redirect('/admin/payments');
    }

    const startedAt = new Date();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30-day pro period

    // Create or update subscription
    const { data: sub } = await supabase.from('subscriptions').insert([{
      user_id: payment.user_id,
      plan_type: payment.plan_type,
      status: 'active',
      started_at: startedAt,
      expires_at: expiresAt
    }]).select().single();

    await supabase.from('payments').update({
      status: 'approved',
      subscription_id: sub ? sub.id : null,
      reviewed_by: req.session.user.id,
      reviewed_at: new Date()
    }).eq('id', payment.id);

    await supabase.from('users').update({ is_pro: true }).eq('id', payment.user_id);

    req.flash('success_msg', 'Payment approved and user upgraded to Pro.');
    res.redirect('/admin/payments');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Could not approve payment.');
    res.redirect('/admin/payments');
  }
};

// Reject payment
exports.rejectPayment = async (req, res) => {
  await supabase.from('payments').update({
    status: 'rejected',
    reviewed_by: req.session.user.id,
    reviewed_at: new Date()
  }).eq('id', req.params.id);

  req.flash('success_msg', 'Payment rejected.');
  res.redirect('/admin/payments');
};

// List reports
exports.listReports = async (req, res) => {
  const { data: reports } = await supabase
    .from('reports')
    .select('*, users(full_name, email)')
    .order('created_at', { ascending: false });

  res.render('admin/reports', { title: 'Reports', reports: reports || [] });
};

// Update report status
exports.updateReportStatus = async (req, res) => {
  await supabase.from('reports').update({
    status: req.body.status,
    reviewed_by: req.session.user.id
  }).eq('id', req.params.id);

  req.flash('success_msg', 'Report updated.');
  res.redirect('/admin/reports');
};