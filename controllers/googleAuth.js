const jwt = require("jsonwebtoken");

const googleLoginSuccess = (req, res) => {
  try {
    // Step 1: Get authenticated MongoDB user
    const user = req.user;

    // Step 2: Create JWT payload
    const payload = {
      _id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    };

    // Step 3: Generate your application's JWT
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXP,
    });

    // Step 4: Store JWT in HTTP-only cookie
    res.cookie(process.env.COOKIE_NAME, token, {
      maxAge: Number(process.env.COOKIE_MAX_AGE),
      httpOnly: true,
      signed: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    // Step 5: Redirect user to dashboard
    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Google login error:", error);

    return res.redirect("/?error=google_auth_failed");
  }
};

module.exports = { googleLoginSuccess };
