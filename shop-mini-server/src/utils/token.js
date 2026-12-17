import jwt from "jsonwebtoken";

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

export function signGuestOrderToken(orderId) {
  return jwt.sign(
    { orderId, purpose: "guest-order" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

export function verifyGuestOrderToken(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  if (payload.purpose !== "guest-order") {
    throw new Error("Invalid guest order token");
  }
  return payload;
}
