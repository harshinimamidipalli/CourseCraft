let admin;

try {
  admin = require("../config/firebase");
} catch (error) {
  console.log("Firebase not available, bypassing auth");
}

const authenticateUser = async (req, res, next) => {
  // ✅ If Firebase is not configured → bypass
  if (!admin) {
    console.log("Auth bypassed");
    return next();
  }

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    const decodedToken = await admin.auth().verifyIdToken(token);

    req.user = decodedToken;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = authenticateUser;