require("module-alias/register");
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("@/config/db");

// Contraseñas en texto plano — para login en pruebas
const USERS = [
  { email: "ana@mail.com", password: "Test1234", picture: null },
  { email: "bruno@mail.com", password: "Test1234", picture: null },
  { email: "carla@mail.com", password: "Test1234", picture: null },
];

const POSTS = [
  // user index 0 — ana
  {
    title: "Silla de escritorio ergonómica",
    description: "Excelente estado, respaldo ajustable.",
    price: 45000,
    images: [],
    category: "hogar",
    location: "Santiago",
    userIdx: 0,
  },
  {
    title: 'Bicicleta de montaña 29"',
    description: "Poco uso, frenos hidráulicos.",
    price: 180000,
    images: [],
    category: "deporte",
    location: "Providencia",
    userIdx: 0,
  },
  {
    title: "Microondas Samsung 23L",
    description: "Funciona perfecto, vendo por mudanza.",
    price: 35000,
    images: [],
    category: "electrodomésticos",
    location: "Las Condes",
    userIdx: 0,
  },

  // user index 1 — bruno
  {
    title: "iPhone 12 64GB",
    description: "Sin rayones, batería al 91%.",
    price: 320000,
    images: [],
    category: "tecnología",
    location: "Ñuñoa",
    userIdx: 1,
  },
  {
    title: "Mesa de comedor 6 personas",
    description: "Madera sólida, incluye 4 sillas.",
    price: 95000,
    images: [],
    category: "hogar",
    location: "Maipú",
    userIdx: 1,
  },
  {
    title: "Caña de pescar + reel",
    description: "Kit completo para pesca en río.",
    price: 28000,
    images: [],
    category: "deporte",
    location: "Pudahuel",
    userIdx: 1,
  },

  // user index 2 — carla
  {
    title: 'Laptop Lenovo IdeaPad 15"',
    description: "Core i5, 8GB RAM, 256GB SSD.",
    price: 420000,
    images: [],
    category: "tecnología",
    location: "Santiago",
    userIdx: 2,
  },
  {
    title: "Cámara Canon EOS Rebel T7",
    description: "Con lente 18-55mm y maletín.",
    price: 290000,
    images: [],
    category: "tecnología",
    location: "Vitacura",
    userIdx: 2,
  },
  {
    title: "Raqueta de tenis Head",
    description: "Grip 3, tensa original.",
    price: 22000,
    images: [],
    category: "deporte",
    location: "La Florida",
    userIdx: 2,
  },
  {
    title: "Librero de 5 repisas",
    description: "MDF blanco, 180cm altura.",
    price: 18000,
    images: [],
    category: "hogar",
    location: "Santiago",
    userIdx: 2,
  },
];

// favorites[i] = { userIdx, postIdx }
const FAVORITES = [
  { userIdx: 0, postIdx: 3 }, // ana    → iPhone de bruno
  { userIdx: 0, postIdx: 6 }, // ana    → Laptop de carla
  { userIdx: 1, postIdx: 0 }, // bruno  → Silla de ana
  { userIdx: 1, postIdx: 7 }, // bruno  → Cámara de carla
  { userIdx: 2, postIdx: 1 }, // carla  → Bicicleta de ana
  { userIdx: 2, postIdx: 3 }, // carla  → iPhone de bruno
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Limpiar en orden inverso a las FK
    await client.query("DELETE FROM favorites");
    await client.query("DELETE FROM posts");
    await client.query("DELETE FROM users");
    await client.query("ALTER SEQUENCE users_id_seq RESTART WITH 1");
    await client.query("ALTER SEQUENCE posts_id_seq RESTART WITH 1");
    await client.query("ALTER SEQUENCE favorites_id_seq RESTART WITH 1");

    // Insertar usuarios
    const userIds = [];
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      const res = await client.query(
        "INSERT INTO users (email, password, picture) VALUES ($1, $2, $3) RETURNING id",
        [u.email, hash, u.picture],
      );
      userIds.push(res.rows[0].id);
      console.log(`✓ Usuario: ${u.email} (contraseña: ${u.password})`);
    }

    // Insertar posts
    const postIds = [];
    for (const p of POSTS) {
      const res = await client.query(
        `INSERT INTO posts (title, description, price, images, category, location, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          p.title,
          p.description,
          p.price,
          p.images,
          p.category,
          p.location,
          userIds[p.userIdx],
        ],
      );
      postIds.push(res.rows[0].id);
      console.log(`✓ Post: ${p.title}`);
    }

    // Insertar favoritos
    for (const f of FAVORITES) {
      await client.query(
        "INSERT INTO favorites (user_id, post_id) VALUES ($1, $2)",
        [userIds[f.userIdx], postIds[f.postIdx]],
      );
    }
    console.log(`✓ ${FAVORITES.length} favoritos insertados`);

    await client.query("COMMIT");
    console.log("\n✅ Seed completado.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Error en seed:", err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
