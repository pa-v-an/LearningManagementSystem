import mongoose from "mongoose";

const { Schema, model } = mongoose;
const opts = { timestamps: true };

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student",
    },
    bio: { type: String, default: "" },
    avatar: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  opts,
);

const courseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    instructorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, default: "General" },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    price: { type: Number, min: 0, default: 0 },
    learningObjectives: [String],
    prerequisites: [String],
    status: {
      type: String,
      enum: ["draft", "pending", "published", "rejected"],
      default: "draft",
    },
    rejectionReason: { type: String, default: "" },
    averageRating: { type: Number, default: 0 },
    totalEnrollments: { type: Number, default: 0 },
  },
  opts,
);

const sectionSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  opts,
);

const lessonSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    sectionId: { type: Schema.Types.ObjectId, ref: "Section", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    videoUrl: {
      type: String,
      default: "https://www.youtube.com/embed/ysz5S6PUM-U",
    },
    duration: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    isFreePreview: { type: Boolean, default: false },
  },
  opts,
);

const enrollmentSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    lastAccessedLesson: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      default: null,
    },
    progressPercentage: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "completed"], default: "active" },
    completedAt: { type: Date, default: null },
  },
  opts,
);
enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

const quizSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true },
        explanation: { type: String, default: "" },
        marks: { type: Number, default: 1 },
      },
    ],
    passingPercentage: { type: Number, default: 60 },
  },
  opts,
);

const attemptSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    answers: [Number],
    score: Number,
    totalMarks: Number,
    percentage: Number,
    passed: Boolean,
  },
  opts,
);

const reviewSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
  },
  opts,
);
reviewSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: String,
    message: String,
    type: { type: String, default: "info" },
    isRead: { type: Boolean, default: false },
  },
  opts,
);

const certificateSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    certificateId: { type: String, unique: true, required: true },
    issuedAt: { type: Date, default: Date.now },
  },
  opts,
);

export const User = model("User", userSchema);
export const Course = model("Course", courseSchema);
export const Section = model("Section", sectionSchema);
export const Lesson = model("Lesson", lessonSchema);
export const Enrollment = model("Enrollment", enrollmentSchema);
export const Quiz = model("Quiz", quizSchema);
export const QuizAttempt = model("QuizAttempt", attemptSchema);
export const Review = model("Review", reviewSchema);
export const Notification = model("Notification", notificationSchema);
export const Certificate = model("Certificate", certificateSchema);
