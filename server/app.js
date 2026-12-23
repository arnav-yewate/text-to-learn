import express from "express";
import cors from "cors";
import { checkJwt } from './middlewares/auth.js';
import { validatePrompt } from './middlewares/validate.js';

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

app.post("/api/courses",checkJwt,validatePrompt,(req,res)=>
{
    const userInput = req.body.prompt;

    console.log(userInput);
    res.json({ message: userInput
        
     });

});

export default app;