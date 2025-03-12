import { Router } from "express";
import clientRoutes from "./client.routes";

const router = Router();

router.get("/", (req, res) => {
    res.json({ message: "API Rodando!" });
});

router.use("/clients", clientRoutes);

export default router;