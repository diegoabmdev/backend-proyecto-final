process.env.NODE_ENV = "test";
const request = require("supertest");
const app = require("@/index");
const pool = require("@/config/db");
const { closePool } = require("@/consultas");

let token;
let postId;

beforeAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");

  await request(app)
    .post("/users")
    .send({ email: "autor@example.com", password: "pass123" });
  const login = await request(app)
    .post("/login")
    .send({ email: "autor@example.com", password: "pass123" });
  token = login.body.token;
});

afterAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");
  await closePool();
});

describe("POST /posts", () => {
  it("201 — crea publicación con token válido", async () => {
    const res = await request(app)
      .post("/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Guitarra eléctrica",
        price: 150000,
        location: "Santiago",
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    postId = res.body.id;
  });

  it("401 — sin token", async () => {
    const res = await request(app)
      .post("/posts")
      .send({ title: "Sin token", price: 1000 });
    expect(res.status).toBe(401);
  });

  it("400 — faltan campos obligatorios", async () => {
    const res = await request(app)
      .post("/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({ description: "Sin título ni precio" });
    expect(res.status).toBe(400);
  });
});

describe("GET /posts", () => {
  it("200 — retorna lista de publicaciones paginada", async () => {
    const res = await request(app).get("/posts");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.posts)).toBe(true);
    expect(res.body).toHaveProperty("total");
    expect(res.body).toHaveProperty("page");
  });

  it("200 — filtra por búsqueda", async () => {
    const res = await request(app).get("/posts?search=guitarra");
    expect(res.status).toBe(200);
    expect(res.body.posts.length).toBeGreaterThan(0);
  });

  it("200 — ordena por precio ascendente", async () => {
    const res = await request(app).get("/posts?order=asc");
    expect(res.status).toBe(200);
  });
});

describe("GET /posts/:id", () => {
  it("200 — retorna publicación por id con datos del usuario", async () => {
    const res = await request(app).get(`/posts/${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(postId);
    expect(res.body).toHaveProperty("user");
  });

  it("404 — id inexistente", async () => {
    const res = await request(app).get("/posts/999999");
    expect(res.status).toBe(404);
  });
});

describe("PUT /posts/:id", () => {
  it("200 — actualiza publicación propia", async () => {
    const res = await request(app)
      .put(`/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Guitarra actualizada", price: 120000 });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Guitarra actualizada");
  });

  it("401 — sin token", async () => {
    const res = await request(app)
      .put(`/posts/${postId}`)
      .send({ title: "Sin auth" });
    expect(res.status).toBe(401);
  });

  it("404 — id inexistente", async () => {
    const res = await request(app)
      .put("/posts/999999")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Nope" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /posts/:id", () => {
  it("204 — elimina publicación propia", async () => {
    const res = await request(app)
      .delete(`/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("404 — ya fue eliminada", async () => {
    const res = await request(app)
      .delete(`/posts/${postId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
