const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const User = require("../models/User");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ["profile", "email"],
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleId = profile.id;

        const email = profile.email?.[0].value?.toLowerCase();

        const emailVerified = profile._json?.email_verified;

        if (!email || !emailVerified) {
          return done(null, false);
        }

        const user = await User.findone({ googleId });

        if (user) {
          return done(null, user);
        }

        user = await User.findone({ email });

        if (user) {
          if (!user.googleId) {
            user.googleId = googleId;
            await user.save();
          }

          return done(null, user);
        }

        user = await User.create({
          firstName: profile.name?.givenName || "Google",
          lastName: profile.name?.familyName || "User",
          email,
          googleId,
          password: null,
        });

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

module.exports = passport;
