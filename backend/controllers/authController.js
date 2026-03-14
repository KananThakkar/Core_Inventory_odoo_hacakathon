// Auth Controller — all authentication business logic
const supabase = require('../config/supabaseClient');

/**
 * SIGNUP
 * 1. Check login_id uniqueness in profiles table
 * 2. Check email uniqueness in profiles table
 * 3. Create user via Supabase Auth
 * 4. Upsert login_id + email into profiles table
 *
 * BUG FIX: Uses .upsert() instead of .update() because Supabase may or may
 * not auto-create a profiles row via trigger when auth.users is created.
 * .upsert() handles both cases — inserts if no row, updates if one exists.
 */
async function signup(req, res, next) {
  try {
    const { loginId, email, password } = req.body;
    const emailLower = email.toLowerCase();

    // Check if login_id already exists
    const { data: existingLoginId } = await supabase
      .from('profiles')
      .select('id')
      .eq('login_id', loginId)
      .maybeSingle();

    if (existingLoginId) {
      return res.status(400).json({ error: 'Login ID already exists. Please choose a unique Login ID.' });
    }

    // Check if email already exists in profiles
    const { data: existingEmail } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', emailLower)
      .maybeSingle();

    if (existingEmail) {
      return res.status(400).json({ error: 'Email already exists. Please use a different email.' });
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: emailLower,
      password: password,
      email_confirm: true, // Auto-confirm for hackathon speed
    });

    if (authError) {
      console.error('Supabase auth signup error:', authError.message);
      return res.status(400).json({ error: authError.message });
    }

    const userId = authData.user.id;

    // Upsert into profiles — handles both cases:
    // Case A: Trigger auto-created a row → this updates it with login_id + email
    // Case B: No trigger → this inserts a new row with the correct id
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        login_id: loginId,
        email: emailLower,
      }, {
        onConflict: 'id',
      });

    if (profileError) {
      console.error('Profile upsert error:', profileError.message);
      // Clean up the auth user if profile fails
      await supabase.auth.admin.deleteUser(userId);
      return res.status(500).json({ error: 'Failed to create user profile. Please try again.' });
    }

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * LOGIN
 * 1. Look up login_id in profiles to get the associated email
 * 2. Sign in with Supabase Auth using email + password
 * 3. Return session data on success
 */
async function login(req, res, next) {
  try {
    const { loginId, password } = req.body;

    // Look up the email associated with this login_id
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('login_id', loginId)
      .maybeSingle();

    if (profileError || !profile) {
      return res.status(401).json({ error: 'Invalid Login Id or Password' });
    }

    // Create a temporary client just to perform the login without mutating the global service_role client's session
    const { createClient } = require('@supabase/supabase-js');
    const loginClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    // Sign in with Supabase Auth
    const { data: authData, error: authError } = await loginClient.auth.signInWithPassword({
      email: profile.email,
      password: password,
    });

    if (authError) {
      return res.status(401).json({ error: 'Invalid Login Id or Password' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: authData.user.id,
        loginId: loginId,
        email: profile.email,
      },
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * FORGOT PASSWORD — Step 1
 * Sends a 6-digit OTP to the user's email via Supabase Auth recovery flow.
 */
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const emailLower = email.toLowerCase();

    // Verify the email exists in our profiles table first
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', emailLower)
      .maybeSingle();

    if (!profile) {
      // Always return success to prevent email enumeration attacks
      return res.json({
        success: true,
        message: 'If an account exists with this email, an OTP has been sent.',
      });
    }

    // Send the recovery OTP email
    const { error } = await supabase.auth.resetPasswordForEmail(emailLower);

    if (error) {
      console.error('Reset password error:', error.message);
      return res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
    }

    res.json({
      success: true,
      message: 'A 6-digit OTP has been sent to your email.',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * VERIFY OTP — Step 2
 * Verifies the 6-digit OTP and sets the new password.
 * 1. Verify OTP with supabase.auth.verifyOtp({ type: 'recovery' })
 * 2. Update password with admin.updateUserById()
 */
async function verifyOtpAndResetPassword(req, res, next) {
  try {
    const { email, otp, newPassword } = req.body;
    const emailLower = email.toLowerCase();

    // Create a temporary client to verify OTP without mutating the global service_role client's session
    const { createClient } = require('@supabase/supabase-js');
    const otpClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    // Step 1: Verify the OTP token
    const { data: verifyData, error: verifyError } = await otpClient.auth.verifyOtp({
      email: emailLower,
      token: otp,
      type: 'recovery',
    });

    if (verifyError || !verifyData?.user) {
      return res.status(400).json({ error: 'Invalid or expired OTP. Please try again.' });
    }

    // Step 2: Update the user's password using admin API
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      verifyData.user.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Password update error:', updateError.message);
      return res.status(500).json({ error: 'Failed to reset password. Please try again.' });
    }

    res.json({
      success: true,
      message: 'Password reset successfully! You can now login with your new password.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, forgotPassword, verifyOtpAndResetPassword };
