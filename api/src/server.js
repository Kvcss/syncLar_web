require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const { resolveTenant } = require("./middlewares/tenant");
const errorMiddleware = require("./middlewares/error");

const setupRoutes = require("./routes/setup.routes");
const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const residentsRoutes = require("./routes/residents.routes");
const publicRoutes = require("./routes/public.routes");

const app = express();

app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

// bootstrap (não depende de tenant)
app.use("/setup", setupRoutes);

// daqui pra baixo, TODO request precisa resolver tenant pelo host/subdomínio
app.use(resolveTenant);

app.use("/public", publicRoutes);
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/residents", residentsRoutes);

app.use((req, res) => res.status(404).json({ message: "Rota não encontrada" }));
app.use(errorMiddleware);

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API rodando em http://localhost:${port}`));
