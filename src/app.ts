import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import itemsRoutes from "./modules/items/items.routes.js";
import outfitsRoutes from "./modules/outfits/outfits.routes.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/items", itemsRoutes);
app.use("/api/outfits", outfitsRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Lookeo API funcionando" });
});

app.use(notFound);
app.use(errorHandler);

export default app;
