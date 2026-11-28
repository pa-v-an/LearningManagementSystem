import { Router } from "express";
import { protect, optionalProtect, allow } from "../middleware/auth.js";
import * as auth from "../controllers/authController.js";
import * as courses from "../controllers/courseController.js";
import * as learning from "../controllers/learningController.js";
import * as admin from "../controllers/adminController.js";

const router = Router();
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.get("/health", (req, res) =>
  res.json({ status: "ok", service: "LearnHub API" }),
);
router.post("/auth/register", wrap(auth.register));
router.post("/auth/login", wrap(auth.login));
router.post("/auth/logout", protect, auth.logout);
router.get("/auth/me", protect, auth.me);

router.get("/courses", wrap(courses.listCourses));
router.get("/courses/:id", optionalProtect, wrap(courses.getCourse));
router.post(
  "/courses",
  protect,
  allow("instructor", "admin"),
  wrap(courses.createCourse),
);
router.put(
  "/courses/:id",
  protect,
  allow("instructor", "admin"),
  wrap(courses.updateCourse),
);
router.delete(
  "/courses/:id",
  protect,
  allow("instructor", "admin"),
  wrap(courses.deleteCourse),
);
router.patch(
  "/courses/:id/submit",
  protect,
  allow("instructor"),
  wrap(courses.submitCourse),
);
router.patch(
  "/courses/:id/approve",
  protect,
  allow("admin"),
  wrap(courses.approveCourse),
);
router.patch(
  "/courses/:id/reject",
  protect,
  allow("admin"),
  wrap(courses.rejectCourse),
);
router.post(
  "/courses/:courseId/sections",
  protect,
  allow("instructor", "admin"),
  wrap(courses.addSection),
);
router.post(
  "/sections/:sectionId/lessons",
  protect,
  allow("instructor", "admin"),
  wrap(courses.addLesson),
);
router.get(
  "/instructor/courses",
  protect,
  allow("instructor"),
  wrap(courses.myInstructorCourses),
);
router.get(
  "/instructor/dashboard",
  protect,
  allow("instructor"),
  wrap(courses.instructorDashboard),
);
router.get(
  "/instructor/courses/:id/students",
  protect,
  allow("instructor", "admin"),
  wrap(courses.courseStudents),
);

router.post(
  "/enrollments/:courseId",
  protect,
  allow("student"),
  wrap(learning.enroll),
);
router.get(
  "/enrollments/my-courses",
  protect,
  allow("student"),
  wrap(learning.myCourses),
);
router.post(
  "/progress/:lessonId/complete",
  protect,
  allow("student"),
  wrap(learning.completeLesson),
);
router.get(
  "/student/dashboard",
  protect,
  allow("student"),
  wrap(learning.studentDashboard),
);

router.post(
  "/quizzes",
  protect,
  allow("instructor", "admin"),
  wrap(learning.createQuiz),
);
router.get("/quizzes/:id", protect, wrap(learning.getQuiz));
router.post(
  "/quizzes/:id/attempt",
  protect,
  allow("student"),
  wrap(learning.attemptQuiz),
);

router.post(
  "/courses/:courseId/reviews",
  protect,
  allow("student"),
  wrap(learning.addReview),
);
router.get("/courses/:courseId/reviews", wrap(learning.listReviews));
router.get(
  "/certificates/my-certificates",
  protect,
  allow("student"),
  wrap(learning.myCertificates),
);
router.get("/notifications", protect, wrap(learning.notifications));
router.patch(
  "/notifications/:id/read",
  protect,
  wrap(learning.readNotification),
);

router.get("/admin/dashboard", protect, allow("admin"), wrap(admin.dashboard));
router.get("/admin/users", protect, allow("admin"), wrap(admin.users));
router.get(
  "/admin/courses/pending",
  protect,
  allow("admin"),
  wrap(admin.pendingCourses),
);

export default router;
