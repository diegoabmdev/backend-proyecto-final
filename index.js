require("module-alias/register");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const usersRouter = require("@/routes/users");
const postsRouter = require("@/routes/posts");
const favoritesRouter = require("@/routes/favorites");
const { errorHandler } = require("@/middlewares");

const app = express();
app.use(cors());
app.use(morgan("dev", { skip: () => process.env.NODE_ENV === "test" }));
app.use(express.json());

app.use("/", usersRouter);
app.use("/posts", postsRouter);
app.use("/favorites", favoritesRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () =>
    console.log(`Servidor corriendo en http://localhost:${PORT}`),
  );
}

module.exports = app;
