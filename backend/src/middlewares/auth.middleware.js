const foodPartnerModel = require("../models/foodPartnerModel");
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

function getToken(req, cookieName) {
  let token = req.cookies?.[cookieName];

  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.substring(7);
  }

  return token;
}

async function authFoodPartnerMiddleware(req, res, next) {
  const token = getToken(req, "partnerToken");

  if (!token) {
    return res.status(401).json({ message: "Unauthorized access" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const foodPartner = await foodPartnerModel.findById(decoded.id);
    if (!foodPartner) {
      return res.status(401).json({ message: "Food partner not found" });
    }

    req.foodPartner = foodPartner;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

async function authUserMiddleware(req, res, next) {
    const token = getToken(req, "userToken");

    if (!token) {
        return res.status(401).json({ message: "Unauthorized access" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

async function optionalAuthUserMiddleware(req, res, next) {
  const token = getToken(req, "userToken");
  if (!token) return next();

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next();
  }

  try {
    req.user = await userModel.findById(decoded.id) || undefined;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  authFoodPartnerMiddleware,
  authUserMiddleware,
  optionalAuthUserMiddleware
};
