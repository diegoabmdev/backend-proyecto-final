const jwt = require("jsonwebtoken");
const { jwtSecret } = require("@/config/env");
const { buscarPostPorId } = require("@/consultas");

// verifica que el header Authorization traiga un Bearer token válido
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token requerido" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
};

// devuelve un middleware que valida que los campos indicados estén presentes en req.body (rechaza null, undefined y cadena vacía)
const validateFields =
  (...fields) =>
  (req, res, next) => {
    const missing = fields.filter(
      (f) => req.body[f] == null || req.body[f] === "",
    );
    if (missing.length > 0) {
      return res
        .status(400)
        .json({ message: `Campos requeridos: ${missing.join(", ")}` });
    }
    next();
  };

// valida que price sea un número entero positivo
const validatePrice = (req, res, next) => {
  if (req.body.price == null) return next();
  const price = Number(req.body.price);
  if (!Number.isInteger(price) || price < 0) {
    return res.status(400).json({
      message: "El precio debe ser un número entero mayor o igual a 0",
    });
  }
  next();
};

// Mensajes específicos
const UNIQUE_MESSAGES = {
  users_email_key: "El email ya está registrado",
  favorites_user_id_post_id_key: "La publicación ya está en favoritos",
};

// verifica que el post existe y que el usuario autenticado es el dueño; adjunta req.post para evitar una segunda query en el handler
const checkPostOwner = async (req, res, next) => {
  try {
    const result = await buscarPostPorId(req.params.id);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Publicación no encontrada" });
    }
    if (result.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "No autorizado" });
    }
    req.post = result.rows[0];
    next();
  } catch (err) {
    next(err);
  }
};

// Manejador centralizado de errores
const errorHandler = (err, req, res, _next) => {
  switch (err.code) {
    case "23505": {
      const message = UNIQUE_MESSAGES[err.constraint] || "Recurso duplicado";
      return res.status(409).json({ message });
    }
    case "23503":
      return res.status(400).json({ message: "Referencia inválida" });
    case "23502":
      return res.status(400).json({ message: "Falta un campo requerido" });
    case "22P02":
      return res.status(400).json({ message: "Formato de datos inválido" });
    default:
      console.error(err);
      return res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = { verifyToken, validateFields, validatePrice, checkPostOwner, errorHandler };
