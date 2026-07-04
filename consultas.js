const pool = require("@/config/db");

// Convierte cadena vacía y undefined a null para consistencia en la BD
const toNull = (val) => (val == null || val === "" ? null : val);

// USERS
const crearUsuario = (email, hashedPassword, picture) =>
  pool.query(
    "INSERT INTO users (email, password, picture) VALUES ($1, $2, $3) RETURNING id, email, picture",
    [email, hashedPassword, toNull(picture)],
  );

const buscarUsuarioPorEmail = (email) =>
  pool.query(
    "SELECT id, email, password, picture FROM users WHERE email = $1",
    [email],
  );

// POSTS
const obtenerPosts = (
  search,
  category,
  order,
  limit = 10,
  offset = 0,
  userId = null,
) => {
  let query = `
    SELECT p.id, p.title, p.description, p.price, p.images, p.location, p.category, p.user_id,
           COUNT(*) OVER() AS total_count
    FROM posts p
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    query += ` AND p.title ILIKE $${params.length}`;
  }
  if (category) {
    params.push(category);
    query += ` AND p.category = $${params.length}`;
  }
  if (userId) {
    params.push(userId);
    query += ` AND p.user_id = $${params.length}`;
  }

  if (order === "asc") query += " ORDER BY p.price ASC";
  else if (order === "desc") query += " ORDER BY p.price DESC";
  else query += " ORDER BY p.created_at DESC";

  params.push(limit);
  query += ` LIMIT $${params.length}`;
  params.push(offset);
  query += ` OFFSET $${params.length}`;

  return pool.query(query, params);
};

const obtenerPostPorId = (id) =>
  pool.query(
    `SELECT p.id, p.title, p.description, p.price, p.images, p.location, p.category, p.created_at,
            u.id AS user_id, u.email AS user_email, u.picture AS user_picture
     FROM posts p
     JOIN users u ON p.user_id = u.id
     WHERE p.id = $1`,
    [id],
  );

const crearPost = (
  title,
  description,
  price,
  images,
  location,
  category,
  userId,
) => {
  const validImages = (images || []).filter(Boolean);
  return pool.query(
    `INSERT INTO posts (title, description, price, images, location, category, user_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [
      title,
      toNull(description),
      price,
      validImages.length ? validImages : null,
      toNull(location),
      toNull(category),
      userId,
    ],
  );
};

const actualizarPost = (
  id,
  title,
  description,
  price,
  images,
  location,
  category,
) => {
  const validImages = (images || []).filter(Boolean);
  return pool.query(
    `UPDATE posts SET title=$1, description=$2, price=$3, images=$4, location=$5, category=$6
     WHERE id=$7 RETURNING *`,
    [
      title,
      toNull(description),
      price,
      validImages.length ? validImages : null,
      toNull(location),
      toNull(category),
      id,
    ],
  );
};

const eliminarPost = (id) =>
  pool.query("DELETE FROM posts WHERE id = $1", [id]);

const buscarPostPorId = (id) =>
  pool.query(
    "SELECT id, user_id, title, description, price, images, location, category FROM posts WHERE id = $1",
    [id],
  );

// FAVORITES
const obtenerFavoritos = (userId) =>
  pool.query(
    `SELECT f.id, p.id AS post_id, p.title, p.price, p.images
     FROM favorites f
     JOIN posts p ON f.post_id = p.id
     WHERE f.user_id = $1
     ORDER BY f.id DESC`,
    [userId],
  );

const agregarFavorito = (userId, postId) =>
  pool.query(
    "INSERT INTO favorites (user_id, post_id) VALUES ($1, $2) RETURNING id, user_id, post_id",
    [userId, postId],
  );

const buscarFavoritoById = (id, userId) =>
  pool.query("SELECT * FROM favorites WHERE id = $1 AND user_id = $2", [
    id,
    userId,
  ]);

const eliminarFavorito = (id) =>
  pool.query("DELETE FROM favorites WHERE id = $1", [id]);

const closePool = () => pool.end();

module.exports = {
  closePool,
  crearUsuario,
  buscarUsuarioPorEmail,
  obtenerPosts,
  obtenerPostPorId,
  crearPost,
  actualizarPost,
  eliminarPost,
  buscarPostPorId,
  obtenerFavoritos,
  agregarFavorito,
  buscarFavoritoById,
  eliminarFavorito,
};
