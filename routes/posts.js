const { Router } = require("express");

const {
  verifyToken,
  validateFields,
  validatePrice,
  checkPostOwner,
} = require("@/middlewares");
const {
  obtenerPosts,
  obtenerPostPorId,
  crearPost,
  actualizarPost,
  eliminarPost,
} = require("@/consultas");

const router = Router();

// GET /posts (pública)
router.get("/", async (req, res, next) => {
  const {
    search = "",
    category = "",
    order = "",
    user_id = "",
    page = "1",
    limit = "10",
  } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;
  try {
    const result = await obtenerPosts(
      search,
      category,
      order,
      limitNum,
      offset,
      user_id || null,
    );
    const total =
      result.rows.length > 0 ? parseInt(result.rows[0].total_count, 10) : 0;
    const posts = result.rows.map(({ total_count: _tc, ...post }) => ({
      ...post,
      images: post.images || [],
    }));
    return res.status(200).json({
      posts,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /posts/:id (pública)
router.get("/:id", async (req, res, next) => {
  try {
    const result = await obtenerPostPorId(req.params.id);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Publicación no encontrada" });
    }
    const row = result.rows[0];
    return res.status(200).json({
      id: row.id,
      title: row.title,
      description: row.description,
      price: row.price,
      images: row.images || [],
      location: row.location,
      category: row.category,
      created_at: row.created_at,
      user: {
        id: row.user_id,
        email: row.user_email,
        picture: row.user_picture,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /posts (privada)
router.post(
  "/",
  verifyToken,
  validateFields("title", "price"),
  validatePrice,
  async (req, res, next) => {
    const { title, description, price, images, location, category } = req.body;
    const imagesArray = Array.isArray(images) ? images : [];
    try {
      const result = await crearPost(
        title,
        description,
        price,
        imagesArray,
        location,
        category,
        req.user.id,
      );
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// PUT /posts/:id (privada — solo el dueño; checkPostOwner adjunta req.post)
router.put(
  "/:id",
  verifyToken,
  validatePrice,
  checkPostOwner,
  async (req, res, next) => {
    const { title, description, price, images, location, category } = req.body;
    const prev = req.post;
    const imagesArray = Array.isArray(images) ? images : prev.images || [];
    try {
      const result = await actualizarPost(
        req.params.id,
        title ?? prev.title,
        description ?? prev.description,
        price ?? prev.price,
        imagesArray,
        location ?? prev.location,
        category ?? prev.category,
      );
      return res.status(200).json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /posts/:id (privada — solo el dueño)
router.delete("/:id", verifyToken, checkPostOwner, async (req, res, next) => {
  try {
    await eliminarPost(req.params.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
