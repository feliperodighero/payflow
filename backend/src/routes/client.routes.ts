import { Router } from "express";
import ClientController from "../controllers/ClientController";
import { asyncWrapper } from "../utils/asyncWrapper";

const clientRouter = Router();

clientRouter.post("/", asyncWrapper(ClientController.create));
clientRouter.get("/", asyncWrapper(ClientController.getAll));
clientRouter.get("/:id", asyncWrapper(ClientController.getById));
clientRouter.put("/:id", asyncWrapper(ClientController.update));
clientRouter.delete("/:id", asyncWrapper(ClientController.delete));

export default clientRouter;
