import { Course, Section, Lesson, Enrollment, User } from "../models/index.js";

export async function listCourses(req, res) {
  const filter = { status: "published" };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.level) filter.level = req.query.level;
  if (req.query.search)
    filter.title = { $regex: req.query.search, $options: "i" };
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("instructorId", "name avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Course.countDocuments(filter),
  ]);
  res.json({ courses, page, pages: Math.ceil(total / limit), total });
}

export async function getCourse(req, res) {
  const course = await Course.findById(req.params.id).populate(
    "instructorId",
    "name bio",
  );
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    course.status !== "published" &&
    (!req.user ||
      (req.user.role !== "admin" &&
        String(course.instructorId._id) !== String(req.user._id)))
  ) {
    return res.status(404).json({ message: "Course not found" });
  }
  const sections = await Section.find({ courseId: course._id }).sort("order");
  const sectionIds = sections.map((s) => s._id);
  const lessons = await Lesson.find({ sectionId: { $in: sectionIds } })
    .sort("order")
    .select("-__v");
  res.json({
    course,
    sections: sections.map((s) => ({
      ...s.toObject(),
      lessons: lessons.filter((l) => String(l.sectionId) === String(s._id)),
    })),
  });
}

export async function createCourse(req, res) {
  const course = await Course.create({
    ...req.body,
    instructorId: req.user._id,
    status: "draft",
  });
  res.status(201).json({ course });
}

export async function updateCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  if (course.status === "published" && req.user.role !== "admin")
    course.status = "draft";
  const editable = [
    "title",
    "description",
    "thumbnail",
    "category",
    "level",
    "price",
    "learningObjectives",
    "prerequisites",
  ];
  for (const key of editable) {
    if (req.body[key] !== undefined) course[key] = req.body[key];
  }
  await course.save();
  res.json({ course });
}

export async function deleteCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  if (course.status !== "draft" && req.user.role !== "admin")
    return res
      .status(400)
      .json({ message: "Only draft courses can be deleted" });
  await Promise.all([
    Section.deleteMany({ courseId: course._id }),
    Lesson.deleteMany({ courseId: course._id }),
  ]);
  await course.deleteOne();
  res.json({ message: "Course deleted" });
}

export async function submitCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (String(course.instructorId) !== String(req.user._id))
    return res.status(403).json({ message: "Not your course" });
  course.status = "pending";
  await course.save();
  res.json({ course });
}

export async function approveCourse(req, res) {
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { status: "published", rejectionReason: "" },
    { new: true },
  );
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json({ course });
}
export async function rejectCourse(req, res) {
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    {
      status: "rejected",
      rejectionReason: req.body.reason || "Please revise and resubmit.",
    },
    { new: true },
  );
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json({ course });
}

export async function addSection(req, res) {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  const section = await Section.create({ ...req.body, courseId: course._id });
  res.status(201).json({ section });
}
export async function addLesson(req, res) {
  const section = await Section.findById(req.params.sectionId);
  if (!section) return res.status(404).json({ message: "Section not found" });
  const course = await Course.findById(section.courseId);
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  const lesson = await Lesson.create({
    ...req.body,
    sectionId: section._id,
    courseId: course._id,
  });
  res.status(201).json({ lesson });
}

export async function myInstructorCourses(req, res) {
  const courses = await Course.find({ instructorId: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ courses });
}
export async function instructorDashboard(req, res) {
  const courses = await Course.find({ instructorId: req.user._id });
  const ids = courses.map((c) => c._id);
  const enrollments = await Enrollment.countDocuments({
    courseId: { $in: ids },
  });
  res.json({
    totalCourses: courses.length,
    publishedCourses: courses.filter((c) => c.status === "published").length,
    pendingCourses: courses.filter((c) => c.status === "pending").length,
    totalEnrollments: enrollments,
  });
}
export async function courseStudents(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (
    req.user.role !== "admin" &&
    String(course.instructorId) !== String(req.user._id)
  )
    return res.status(403).json({ message: "Not your course" });
  const enrollments = await Enrollment.find({ courseId: course._id }).populate(
    "studentId",
    "name email",
  );
  res.json({ enrollments });
}
