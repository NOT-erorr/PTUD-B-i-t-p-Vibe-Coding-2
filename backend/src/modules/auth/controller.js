const authService = require('./service');

class AuthController {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      const result = await authService.login(username, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async me(req, res) {
    res.json({ user: req.user });
  }
}

module.exports = new AuthController();
