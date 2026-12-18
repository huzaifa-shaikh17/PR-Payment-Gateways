import { User } from "../models/index.js";
import { Session } from "../models/index.js";
import { createHash } from "node:crypto";
import { asyncHandler, HttpError } from "../utils/errors.js";
export const sessionCookieName = "forma.sid";
export const hashSessionToken = (token) =>
  createHash("sha256").update(token).digest("hex");
export function clearSessionCookie(res) {
  res.clearCookie(sessionCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}
export const auth = asyncHandler(async (req, _res, next) => {
  const raw = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookieName}=`))
    ?.slice(sessionCookieName.length + 1);
  if (!raw) throw new HttpError(401, "Sign in to continue.");
  const session = await Session.findOne({
    tokenHash: hashSessionToken(decodeURIComponent(raw)),
    expiresAt: { $gt: new Date() },
  });
  if (!session)
    throw new HttpError(401, "Your session has expired. Please sign in again.");
  req.authSession = session;
  req.user = await User.findById(session.user).select("-passwordHash");
  if (!req.user) {
    await session.deleteOne();
    throw new HttpError(401, "Your session has expired. Please sign in again.");
  }
  next();
});
export const admin = (req, _res, next) =>
  req.user?.role === "admin"
    ? next()
    : next(new HttpError(403, "Administrator access required."));
