import "dotenv/config";
import express from "express";
import routes from "./routes";
import { errorMiddleware } from "./config/middlewares/errorMiddleware";

const app = express();

app.use(express.json());
app.use("/api", routes);
app.use(errorMiddleware);


export default app;