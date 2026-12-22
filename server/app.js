import express from "express";
import cors from "cors";
import { checkJwt } from './middlewares/auth.js';
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health",(req,res) =>
{
    res.status(200).json(
        {
            status:"ok",
            message: "text-to-learn api is running",

        }
    );

});

app.get("/api/private",checkJwt,(req,res) =>
{
    res.status(200).json(
        {
            message: "Authorized access",
            userId: req.auth.payload.sub

        }
    );

});


export default app;