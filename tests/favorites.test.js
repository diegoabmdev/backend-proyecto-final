process.env.NODE_ENV = "test";
const request = require("supertest");
const app = require("@/index");
const pool = require("@/config/db");
const { closePool } = require("@/consultas");

let token;
let postId;
let favId;

beforeAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");

  await request(app)
    .post("/users")
    .send({ email: "fav@example.com", password: "pass123" });
  const login = await request(app)
    .post("/login")
    .send({ email: "fav@example.com", password: "pass123" });
  token = login.body.token;

  const post = await request(app)
    .post("/posts")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Producto favorito", price: 50000 });
  postId = post.body.id;
});

afterAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");
  await closePool();
});

describe("POST /favorites", () => {
  it("201 — agrega a favoritos", async () => {
    const res = await request(app)
      .post("/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({ post_id: postId });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    favId = res.body.id;
  });

  it("409 — ya está en favoritos", async () => {
    const res = await request(app)
      .post("/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({ post_id: postId });
    expect(res.status).toBe(409);
  });

  it("401 — sin token", async () => {
    const res = await request(app).post("/favorites").send({ post_id: postId });
    expect(res.status).toBe(401);
  });

  it("400 — sin post_id", async () => {
    const res = await request(app)
      .post("/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(res.status).toBe(400);
  });
});

describe("GET /favorites", () => {
  it("200 — retorna lista de favoritos con datos del post", async () => {
    const res = await request(app)
      .get("/favorites")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty("post");
  });

  it("401 — sin token", async () => {
    const res = await request(app).get("/favorites");
    expect(res.status).toBe(401);
  });
});

describe("DELETE /favorites/:id", () => {
  it("204 — elimina favorito", async () => {
    const res = await request(app)
      .delete(`/favorites/${favId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("404 — favorito ya eliminado", async () => {
    const res = await request(app)
      .delete(`/favorites/${favId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
