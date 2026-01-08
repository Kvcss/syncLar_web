const { ZodError } = require("zod");
const { Prisma } = require("@prisma/client");

module.exports = function errorMiddleware(err, req, res, next) {
  console.error("❌ Error:", err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Dados inválidos",
      errors: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return res.status(404).json({ message: "Não encontrado" });
    if (err.code === "P2002") return res.status(409).json({ message: "Conflito: valor já existe" });
    if (err.code === "P2022") return res.status(400).json({ message: "Erro no banco de dados", code: "P2022" });
    return res.status(400).json({ message: "Erro no banco", code: err.code });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || "Erro interno";
  return res.status(statusCode).json({ message });
};
