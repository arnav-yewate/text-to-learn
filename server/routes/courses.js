import { Router } from "express";

import { checkJwt } from "../middlewares/auth.js";
import { validatePrompt } from "../middlewares/validate.js";
import { createCourse, getCourses } from "../controllers/courseController.js";

const router = Router();

router.post(
    "/",
    checkJwt,
    validatePrompt,
    createCourse
);

router.get(
    "/",
    checkJwt,
    getCourses
)

export default router;