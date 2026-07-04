const { Router } = require("express");

const { verifyToken, validateFields } = require("@/middlewares");
const {
  obtenerFavoritos,
  agregarFavorito,
  buscarFavoritoById,
  eliminarFavorito,
} = require("@/consultas");

const router = Router();

// GET /favorites (privada)
router.get("/", verifyToken, async (req, res, next) => {
  try {
    const result = await obtenerFavoritos(req.user.id);
    const favorites = result.rows.map((row) => ({
      id: row.id,
      post: {
        id: row.post_id,
        title: row.title,
        price: row.price,
        images: row.images || [],
      },
    }));
    return res.status(200).json(favorites);
  } catch (err) {
    next(err);
  }
});

// POST /favorites (privada)
router.post(
  "/",
  verifyToken,
  validateFields("post_id"),
  async (req, res, next) => {
    const { post_id } = req.body;
    try {
      const result = await agregarFavorito(req.user.id, post_id);
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /favorites/:id (privada)
router.delete("/:id", verifyToken, async (req, res, next) => {
  const { id } = req.params;
  try {
    const existing = await buscarFavoritoById(id, req.user.id);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Favorito no encontrado" });
    }
    await eliminarFavorito(id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
