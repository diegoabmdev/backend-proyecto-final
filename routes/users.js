const { Router } = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { jwtSecret } = require("@/config/env");
const { validateFields } = require("@/middlewares");
const { crearUsuario, buscarUsuarioPorEmail } = require("@/consultas");

const router = Router();

// POST /users — registro (pública)
router.post(
  "/users",
  validateFields("email", "password"),
  async (req, res, next) => {
    const { email, password, picture } = req.body;
    try {
      const hashed = await bcrypt.hash(password, 10);
      const result = await crearUsuario(email, hashed, picture);
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// POST /login (pública)
router.post(
  "/login",
  validateFields("email", "password"),
  async (req, res, next) => {
    const { email, password } = req.body;
    try {
      const result = await buscarUsuarioPorEmail(email);
      if (result.rows.length === 0) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }
      const user = result.rows[0];
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Credenciales inválidas" });
      }
      const token = jwt.sign(
        { id: user.id, email: user.email, picture: user.picture },
        jwtSecret,
        { expiresIn: "24h" },
      );
      return res.status(200).json({
        token,
        user: { id: user.id, email: user.email, picture: user.picture },
      });
    } catch (err) {
      next(err);
    }
  },
);

module.exports = router;
