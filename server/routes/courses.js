import { Router } from "express";

import { checkJwt } from "../middlewares/auth.js";
import { validatePrompt } from "../middlewares/validate.js";
import { createCourse, getCourses, getCourseById } from "../controllers/courseController.js";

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
);

router.get(
    "/:courseId",
    checkJwt,
    getCourseById
);


export default router;