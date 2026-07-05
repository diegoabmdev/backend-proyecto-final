require("module-alias/register");
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("@/config/db");

// Contraseñas en texto plano — para login en pruebas
const USERS = [
  { email: "ana@mail.com", password: "Test1234", picture: null },
  { email: "bruno@mail.com", password: "Test1234", picture: null },
  { email: "carla@mail.com", password: "Test1234", picture: null },
  { email: "diego@mail.com", password: "Test1234", picture: null },
  { email: "elena@mail.com", password: "Test1234", picture: null },
];

const POSTS = [
  // user index 0 — ana
  {
    title: "Silla de escritorio ergonómica",
    description: "Excelente estado, respaldo ajustable.",
    price: 45000,
    images: ["https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&q=80"],
    category: "hogar",
    location: "Santiago",
    userIdx: 0,
  },
  {
    title: 'Bicicleta de montaña 29"',
    description: "Poco uso, frenos hidráulicos.",
    price: 180000,
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80"],
    category: "deportes",
    location: "Providencia",
    userIdx: 0,
  },
  {
    title: "Microondas Samsung 23L",
    description: "Funciona perfecto, vendo por mudanza.",
    price: 35000,
    images: ["https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80"],
    category: "hogar",
    location: "Las Condes",
    userIdx: 0,
  },

  // user index 1 — bruno
  {
    title: "iPhone 12 64GB",
    description: "Sin rayones, batería al 91%.",
    price: 320000,
    images: ["https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80"],
    category: "electronica",
    location: "Ñuñoa",
    userIdx: 1,
  },
  {
    title: "Mesa de comedor 6 personas",
    description: "Madera sólida, incluye 4 sillas.",
    price: 95000,
    images: ["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80"],
    category: "hogar",
    location: "Maipú",
    userIdx: 1,
  },
  {
    title: "Caña de pescar + reel",
    description: "Kit completo para pesca en río.",
    price: 28000,
    images: ["https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80"],
    category: "deportes",
    location: "Pudahuel",
    userIdx: 1,
  },

  // user index 2 — carla
  {
    title: 'Laptop Lenovo IdeaPad 15"',
    description: "Core i5, 8GB RAM, 256GB SSD.",
    price: 420000,
    images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"],
    category: "electronica",
    location: "Santiago",
    userIdx: 2,
  },
  {
    title: "Cámara Canon EOS Rebel T7",
    description: "Con lente 18-55mm y maletín.",
    price: 290000,
    images: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"],
    category: "electronica",
    location: "Vitacura",
    userIdx: 2,
  },
  {
    title: "Raqueta de tenis Head",
    description: "Grip 3, tensa original.",
    price: 22000,
    images: ["https://images.unsplash.com/photo-1554068865-24cedc4987a8?w=800&q=80"],
    category: "deportes",
    location: "La Florida",
    userIdx: 2,
  },
  {
    title: "Librero de 5 repisas",
    description: "MDF blanco, 180cm altura.",
    price: 18000,
    images: ["https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&q=80"],
    category: "hogar",
    location: "Santiago",
    userIdx: 2,
  },

  // user index 3 — diego
  {
    title: "Guitarra acústica Yamaha F310",
    description: "Perfectas condiciones, incluye estuche y afinador.",
    price: 75000,
    images: ["https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800&q=80"],
    category: "otros",
    location: "San Miguel",
    userIdx: 3,
  },
  {
    title: "Monitor LG 24\" Full HD",
    description: "Panel IPS, HDMI y VGA, sin píxeles muertos.",
    price: 110000,
    images: ["https://images.unsplash.com/photo-1527443224154-c4a573d5f5ef?w=800&q=80"],
    category: "electronica",
    location: "Santiago",
    userIdx: 3,
  },
  {
    title: "Zapatillas Nike Air Max 42",
    description: "Usadas 3 veces, talla 42, color blanco.",
    price: 42000,
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"],
    category: "ropa",
    location: "Estación Central",
    userIdx: 3,
  },
  {
    title: "Patines en línea talla 40",
    description: "Freno trasero nuevo, ruedas en buen estado.",
    price: 19000,
    images: ["https://images.unsplash.com/photo-1575383784459-b65bea4d5b8a?w=800&q=80"],
    category: "deportes",
    location: "Ñuñoa",
    userIdx: 3,
  },
  {
    title: "Sofá de 3 cuerpos gris",
    description: "Tapizado en tela, sin manchas ni rasgaduras.",
    price: 130000,
    images: ["https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80"],
    category: "hogar",
    location: "Maipú",
    userIdx: 3,
  },

  // user index 4 — elena
  {
    title: "Tablet Samsung Galaxy Tab A8",
    description: "64GB, WiFi, con funda protectora.",
    price: 195000,
    images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80"],
    category: "electronica",
    location: "Providencia",
    userIdx: 4,
  },
  {
    title: "Impresora HP LaserJet M15w",
    description: "Láser monocromática, WiFi, tóner al 80%.",
    price: 58000,
    images: ["https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=800&q=80"],
    category: "electronica",
    location: "Las Condes",
    userIdx: 4,
  },
  {
    title: "Abrigo de invierno talla M",
    description: "Color camel, lana mezclada, pocas temporadas de uso.",
    price: 25000,
    images: ["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80"],
    category: "ropa",
    location: "Santiago",
    userIdx: 4,
  },
  {
    title: "Set de pesas 20 kg",
    description: "Mancuernas ajustables, soporte incluido.",
    price: 48000,
    images: ["https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80"],
    category: "deportes",
    location: "Vitacura",
    userIdx: 4,
  },
  {
    title: "Cafetera espresso DeLonghi",
    description: "Compacta, depósito 1L, presión 15 bar.",
    price: 85000,
    images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80"],
    category: "hogar",
    location: "La Florida",
    userIdx: 4,
  },
];

// favorites[i] = { userIdx, postIdx }
const FAVORITES = [
  { userIdx: 0, postIdx: 3  }, // ana   → iPhone de bruno
  { userIdx: 0, postIdx: 6  }, // ana   → Laptop de carla
  { userIdx: 0, postIdx: 11 }, // ana   → Monitor de diego
  { userIdx: 1, postIdx: 0  }, // bruno → Silla de ana
  { userIdx: 1, postIdx: 7  }, // bruno → Cámara de carla
  { userIdx: 1, postIdx: 14 }, // bruno → Tablet de elena
  { userIdx: 2, postIdx: 1  }, // carla → Bicicleta de ana
  { userIdx: 2, postIdx: 3  }, // carla → iPhone de bruno
  { userIdx: 2, postIdx: 19 }, // carla → Cafetera de elena
  { userIdx: 3, postIdx: 6  }, // diego → Laptop de carla
  { userIdx: 3, postIdx: 7  }, // diego → Cámara de carla
  { userIdx: 3, postIdx: 15 }, // diego → Impresora de elena
  { userIdx: 4, postIdx: 10 }, // elena → Guitarra de diego
  { userIdx: 4, postIdx: 0  }, // elena → Silla de ana
  { userIdx: 4, postIdx: 4  }, // elena → Mesa de comedor de bruno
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
