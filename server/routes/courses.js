import { Router } from "express";

import { checkJwt } from "../middlewares/auth.js";
import { validatePrompt } from "../middlewares/validate.js";
import { createCourse, getCourses, getCourseById, deleteCourse  } from "../controllers/courseController.js";
import { getLesson, updateLessonCompletion } from "../controllers/lessonController.js";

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

router.delete(
    "/:courseId",
    checkJwt,
    deleteCourse
);

router.get(
    "/:courseId/lessons/:lessonId",
    checkJwt,
    getLesson
);

router.patch(
    "/:courseId/lessons/:lessonId/completion",
    checkJwt,
    updateLessonCompletion
);



export default router;