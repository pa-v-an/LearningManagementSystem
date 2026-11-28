import { User, Course, Enrollment } from '../models/index.js';

export async function dashboard(req, res) {
  const [totalUsers, students, instructors, totalCourses, pendingCourses, enrollments] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'instructor' }),
    Course.countDocuments(), Course.countDocuments({ status: 'pending' }), Enrollment.countDocuments()
  ]);
  res.json({ totalUsers, students, instructors, totalCourses, pendingCourses, enrollments });
}
export async function users(req, res) {
  const list = await User.find().select('-password').sort({ createdAt: -1 }).limit(200);
  res.json({ users: list });
}

export async function pendingCourses(req, res) {
  const courses = await Course.find({ status: 'pending' }).populate('instructorId', 'name email').sort({ createdAt: 1 });
  res.json({ courses });
}
