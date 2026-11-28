import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import {
  User,
  Course,
  Section,
  Lesson,
  Quiz,
  Enrollment,
} from "../models/index.js";

await connectDB();
await Promise.all(
  [User, Course, Section, Lesson, Quiz, Enrollment].map((M) =>
    M.deleteMany({}),
  ),
);
const [admin, instructor, student] = await User.create([
  {
    name: "LearnHub Admin",
    email: "admin@learnhub.local",
    password: await bcrypt.hash("Admin@123", 12),
    role: "admin",
  },
  {
    name: "Alex Instructor",
    email: "instructor@learnhub.local",
    password: await bcrypt.hash("Instructor@123", 12),
    role: "instructor",
  },
  {
    name: "Sam Student",
    email: "student@learnhub.local",
    password: await bcrypt.hash("Student@123", 12),
    role: "student",
  },
]);
const courses = await Course.create([
  {
    title: "React Fundamentals",
    description:
      "Learn components, props, state and hooks through practical lessons.",
    instructorId: instructor._id,
    category: "Web Development",
    level: "Beginner",
    price: 0,
    status: "published",
    learningObjectives: ["Build components", "Use hooks"],
  },
  {
    title: "JavaScript Essentials",
    description: "Understand modern JavaScript and browser fundamentals.",
    instructorId: instructor._id,
    category: "Programming",
    level: "Beginner",
    price: 0,
    status: "published",
  },
  {
    title: "Advanced React Patterns",
    description: "Explore reusable patterns and scalable React architecture.",
    instructorId: instructor._id,
    category: "Web Development",
    level: "Advanced",
    price: 0,
    status: "pending",
  },
]);
const section = await Section.create({
  courseId: courses[0]._id,
  title: "Getting Started",
  order: 1,
});
const lessons = await Lesson.create([
  {
    courseId: courses[0]._id,
    sectionId: section._id,
    title: "Introduction to React",
    description: "What React solves and how it works.",
    order: 1,
    isFreePreview: true,
  },
  {
    courseId: courses[0]._id,
    sectionId: section._id,
    title: "Components and Props",
    description: "Build reusable UI components.",
    order: 2,
  },
]);
await Quiz.create({
  courseId: courses[0]._id,
  title: "React Basics Quiz",
  questions: [
    {
      question: "What is React primarily used for?",
      options: [
        "Building user interfaces",
        "Managing databases",
        "Operating systems",
      ],
      correctAnswer: 0,
      explanation: "React is a UI library.",
    },
    {
      question: "Which hook manages local component state?",
      options: ["useFetch", "useState", "useRoute"],
      correctAnswer: 1,
      explanation: "useState adds state to function components.",
    },
  ],
});
await Enrollment.create({ studentId: student._id, courseId: courses[0]._id });
await Course.updateOne({ _id: courses[0]._id }, { totalEnrollments: 1 });
console.log("Seed complete. Demo accounts are documented in README.md.");
await mongoose.disconnect();
