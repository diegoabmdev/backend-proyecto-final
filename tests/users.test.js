process.env.NODE_ENV = "test";
const request = require("supertest");
const app = require("@/index");
const pool = require("@/config/db");
const { closePool } = require("@/consultas");

beforeAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");
});

afterAll(async () => {
  await pool.query("DELETE FROM favorites");
  await pool.query("DELETE FROM posts");
  await pool.query("DELETE FROM users");
  await closePool();
});

describe("POST /users", () => {
  it("201 — crea un usuario correctamente", async () => {
    const res = await request(app).post("/users").send({
      email: "test@example.com",
      password: "password123",
      picture: "https://example.com/pic.jpg",
    });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.email).toBe("test@example.com");
    expect(res.body).not.toHaveProperty("password");
  });

  it("409 — email duplicado", async () => {
    const res = await request(app).post("/users").send({
      email: "test@example.com",
      password: "otrapass",
    });
    expect(res.status).toBe(409);
  });

  it("400 — faltan campos requeridos", async () => {
    const res = await request(app)
      .post("/users")
      .send({ email: "solo@email.com" });
    expect(res.status).toBe(400);
  });
});

describe("POST /login", () => {
  it("200 — retorna token con credenciales correctas", async () => {
    const res = await request(app).post("/login").send({
      email: "test@example.com",
      password: "password123",
    });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe("test@example.com");
  });

  it("401 — contraseña incorrecta", async () => {
    const res = await request(app).post("/login").send({
      email: "test@example.com",
      password: "incorrecta",
    });
    expect(res.status).toBe(401);
  });

  it("401 — email inexistente", async () => {
    const res = await request(app).post("/login").send({
      email: "noexiste@example.com",
      password: "algo",
    });
    expect(res.status).toBe(401);
  });

  it("400 — faltan campos", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "test@example.com" });
    expect(res.status).toBe(400);
  });
});
