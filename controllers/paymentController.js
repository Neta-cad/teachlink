const supabase = require('../config/supabase');

const PLAN_PRICES = {
  school_pro: 15000,
  tutor_pro: 5000,
  jobseeker_pro: 3000,
  parent_pro: 3000
};

// Show pricing page (public)
exports.showPricing = (req, res) => {
  res.render('upgrade/pricing', { title: 'Pricing' });
};

// Show upgrade/payment form
exports.showUpgradeForm = (req, res) => {
  const user = req.session.user;

  const planMap = {
    school: 'school_pro',
    tutor: 'tutor_pro',
    jobseeker: 'jobseeker_pro',
    parent: 'parent_pro'
  };

  const planType = planMap[user.role];
  const amount = PLAN_PRICES[planType];

  res.render('upgrade/pay', { title: 'Upgrade to Pro', planType, amount });
};

const uploadToSupabase = require('../utils/uploadToSupabase');

// Handle payment proof submission
exports.submitPayment = async (req, res) => {
  try {
    const user = req.session.user;
    const { plan_type, amount } = req.body;

    if (!req.file) {
      req.flash('error_msg', 'Please upload your payment proof screenshot.');
      return res.redirect('/upgrade/pay');
    }

    const proof_url = await uploadToSupabase(req.file, 'payment-proofs');

    const { error } = await supabase.from('payments').insert([{
      user_id: user.id,
      plan_type,
      amount,
      proof_url,
      payment_method: 'bank_transfer',
      status: 'pending'
    }]);

    if (error) {
      console.error(error);
      req.flash('error_msg', 'Could not submit payment. Please try again.');
      return res.redirect('/upgrade/pay');
    }

    req.flash('success_msg', 'Payment submitted! We will review and upgrade your account within 24 hours.');
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Server error.');
    res.redirect('/upgrade/pay');
  }
};