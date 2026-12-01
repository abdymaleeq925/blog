import jwt from 'jsonwebtoken';

const readUserId = (request) => {
  const token = (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded._id;
};

/**
 * Authentication middleware — verifies the JWT from the Authorization header
 * and attaches `userId` to the request.
 */
const checkUser = (request, response, next) => {
  try {
    const userId = readUserId(request);
    if (!userId) {
      return response.status(401).json({ message: 'Authorization token required' });
    }
    request.userId = userId;
    return next();
  } catch {
    return response.status(401).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Like checkUser, but lets anonymous requests through (request.userId stays undefined).
 */
export const optionalUser = (request, response, next) => {
  try {
    request.userId = readUserId(request) || undefined;
  } catch {
    request.userId = undefined;
  }
  next();
};

export default checkUser;
