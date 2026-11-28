import {
  Course,
  Lesson,
  Enrollment,
  Quiz,
  QuizAttempt,
  Review,
  Certificate,
  Notification,
  User,
} from "../models/index.js";

export async function enroll(req, res) {
  const course = await Course.findById(req.params.courseId);
  if (!course || course.status !== "published")
    return res.status(404).json({ message: "Published course not found" });
  if (course.price > 0)
    return res
      .status(402)
      .json({
        message:
          "Paid course checkout is demo-only and no payment has been processed.",
      });
  try {
    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      courseId: course._id,
    });
    await Course.updateOne(
      { _id: course._id },
      { $inc: { totalEnrollments: 1 } },
    );
    await Notification.create({
      userId: req.user._id,
      title: "Enrollment successful",
      message: `You enrolled in ${course.title}`,
    });
    res.status(201).json({ enrollment });
  } catch (e) {
    if (e.code === 11000)
      return res
        .status(409)
        .json({ message: "Already enrolled in this course" });
    throw e;
  }
}
export async function myCourses(req, res) {
  const enrollments = await Enrollment.find({ studentId: req.user._id })
    .populate({
      path: "courseId",
      populate: { path: "instructorId", select: "name" },
    })
    .sort({ updatedAt: -1 });
  res.json({ enrollments });
}
export async function completeLesson(req, res) {
  const lesson = await Lesson.findById(req.params.lessonId);
  if (!lesson) return res.status(404).json({ message: "Lesson not found" });
  const enrollment = await Enrollment.findOne({
    studentId: req.user._id,
    courseId: lesson.courseId,
  });
  if (!enrollment)
    return res.status(403).json({ message: "Enroll in this course first" });
  if (
    !enrollment.completedLessons.some((id) => String(id) === String(lesson._id))
  )
    enrollment.completedLessons.push(lesson._id);
  enrollment.lastAccessedLesson = lesson._id;
  const total = await Lesson.countDocuments({ courseId: lesson.courseId });
  enrollment.progressPercentage = total
    ? Math.round((enrollment.completedLessons.length / total) * 100)
    : 0;
  if (enrollment.progressPercentage === 100) {
    enrollment.status = "completed";
    enrollment.completedAt = new Date();
    const student = await User.findById(req.user._id);
    const course = await Course.findById(lesson.courseId);
    await Certificate.findOneAndUpdate(
      { studentId: req.user._id, courseId: lesson.courseId },
      {
        $setOnInsert: {
          certificateId: `LH-${Date.now()}-${String(req.user._id).slice(-5)}`,
        },
      },
      { upsert: true, new: true },
    );
    await Notification.create({
      userId: req.user._id,
      title: "Course completed",
      message: `You completed ${course.title}`,
    });
  }
  await enrollment.save();
  res.json({ enrollment });
}
export async function studentDashboard(req, res) {
  const enrollments = await Enrollment.find({
    studentId: req.user._id,
  }).populate("courseId", "title thumbnail");
  res.json({
    totalCourses: enrollments.length,
    completedCourses: enrollments.filter((e) => e.status === "completed")
      .length,
    inProgress: enrollments.filter((e) => e.status !== "completed").length,
    enrollments,
  });
}
export async function createQuiz(req, res) {
  const course = await Course.findById(req.body.courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  const quiz = await Quiz.create(req.body);
  res.status(201).json({ quiz });
}
export async function getQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id).select(
    "-questions.correctAnswer -questions.explanation",
  );
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  const enrollment = await Enrollment.findOne({
    studentId: req.user._id,
    courseId: quiz.courseId,
  });
  const course = await Course.findById(quiz.courseId);
  if (
    !enrollment &&
    String(course.instructorId) !== String(req.user._id) &&
    req.user.role !== "admin"
  )
    return res.status(403).json({ message: "Enrollment required" });
  res.json({ quiz });
}
export async function attemptQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  const enrollment = await Enrollment.findOne({
    studentId: req.user._id,
    courseId: quiz.courseId,
  });
  if (!enrollment)
    return res.status(403).json({ message: "Enrollment required" });
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  let score = 0,
    totalMarks = 0;
  quiz.questions.forEach((q, i) => {
    totalMarks += q.marks;
    if (answers[i] === q.correctAnswer) score += q.marks;
  });
  const percentage = totalMarks ? Math.round((score / totalMarks) * 100) : 0;
  const attempt = await QuizAttempt.create({
    studentId: req.user._id,
    quizId: quiz._id,
    courseId: quiz.courseId,
    answers,
    score,
    totalMarks,
    percentage,
    passed: percentage >= quiz.passingPercentage,
  });
  res
    .status(201)
    .json({
      attempt,
      review: quiz.questions.map((q, i) => ({
        question: q.question,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        yourAnswer: answers[i] ?? null,
      })),
    });
}
export async function addReview(req, res) {
  const enrollment = await Enrollment.findOne({
    studentId: req.user._id,
    courseId: req.params.courseId,
  });
  if (!enrollment)
    return res
      .status(403)
      .json({ message: "Only enrolled students can review" });
  const review = await Review.create({
    studentId: req.user._id,
    courseId: req.params.courseId,
    rating: req.body.rating,
    comment: req.body.comment,
  });
  const stats = await Review.aggregate([
    { $match: { courseId: review.courseId } },
    { $group: { _id: null, avg: { $avg: "$rating" } } },
  ]);
  await Course.findByIdAndUpdate(req.params.courseId, {
    averageRating: stats[0]?.avg || 0,
  });
  res.status(201).json({ review });
}
export async function listReviews(req, res) {
  const reviews = await Review.find({ courseId: req.params.courseId })
    .populate("studentId", "name")
    .sort({ createdAt: -1 });
  res.json({ reviews });
}
export async function myCertificates(req, res) {
  const certificates = await Certificate.find({
    studentId: req.user._id,
  }).populate("courseId", "title");
  res.json({ certificates });
}
export async function notifications(req, res) {
  const items = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ notifications: items });
}
export async function readNotification(req, res) {
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true },
  );
  if (!item) return res.status(404).json({ message: "Notification not found" });
  res.json({ notification: item });
}
