const authService = require('../services/authService');
const { success } = require('../utils/responseHandler');

async function register(req, res, next) {
  try {
    const session = await authService.register(req.body);
    success(res, session, 201);
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    success(res, await authService.login(req.body.email, req.body.password));
  } catch (error) { next(error); }
}

function logout(req, res) {
  success(res, { message: 'Logout is performed by discarding the client token' });
}

module.exports = { register, login, logout };
