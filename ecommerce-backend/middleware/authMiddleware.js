const admin = require("firebase-admin");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "petstore-local-dev-secret";

exports.authenticateFirebaseUser = async (req, res, next) => {
  const authHeader = req.header("Authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    return res
      .status(403)
      .json({ message: "No token provided. Access forbidden." });
  }

  // Try local JWT first, then fall back to Firebase ID token verification
  try {
    const decodedLocal = jwt.verify(token, JWT_SECRET);
    if (decodedLocal?.uid) {
      req.user = {
        ...decodedLocal,
        firebaseUID: decodedLocal.uid,
      };
      return next();
    }
  } catch {
    // Not a local JWT; proceed to Firebase verification
  }

  if (!admin.apps.length) {
    return res.status(401).json({
      message: "Unauthorized. Invalid or expired token.",
    });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);

    if (!decodedToken.uid) {
      return res.status(401).json({ message: "Invalid token. UID not found." });
    }

    req.user = {
      ...decodedToken,
      firebaseUID: decodedToken.uid,
    };
    next();
  } catch (error) {
    console.error("Error verifying auth token:", error.message);
    res.status(401).json({
      message: "Unauthorized. Invalid or expired token.",
      error: error.message,
    });
  }
};
