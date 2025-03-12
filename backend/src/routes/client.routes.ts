import { Router } from "express";
import { ClientController } from "../controllers/ClientController";
import { asyncWrapper } from "../utils/asyncWrapper";

const clientRouter = Router();
const clientController = new ClientController();

clientRouter.post("/", asyncWrapper(clientController.create));
clientRouter.get("/", asyncWrapper(clientController.list));
clientRouter.get("/:id", asyncWrapper(clientController.getById));
clientRouter.put("/:id", asyncWrapper(clientController.update));
clientRouter.delete("/:id", asyncWrapper(clientController.delete));

export default clientRouter;