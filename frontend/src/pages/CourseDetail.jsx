import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";
import { BookOpen, Clock3, GraduationCap, CheckCircle2 } from "lucide-react";
export default function CourseDetail() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    api
      .get(`/courses/${id}`)
      .then((r) => setData(r.data))
      .catch((e) => setError(String(e)));
  }, [id]);
  async function enroll() {
    if (!user) return navigate("/login");
    try {
      await api.post(`/enrollments/${id}`);
      setMessage("Enrollment successful. Find this course in your dashboard.");
    } catch (e) {
      setMessage(String(e));
    }
  }
  if (error)
    return (
      <div className="page-container">
        <div className="alert">{error}</div>
      </div>
    );
  if (!data) return <div className="page-container">Loading course…</div>;
  const { course, sections } = data;
  return (
    <div className="page-container detail-layout">
      <div className="detail-main">
        <div className="eyebrow">
          {course.category} / {course.level}
        </div>
        <h1>{course.title}</h1>
        <p className="detail-description">{course.description}</p>
        <div className="detail-byline">
          <span>
            <GraduationCap size={17} /> {course.instructorId?.name}
          </span>
          <span>
            <BookOpen size={17} /> {course.totalEnrollments} learners
          </span>
          <span>
            <Clock3 size={17} /> Self-paced
          </span>
        </div>
        <h2>Course curriculum</h2>
        {sections.length ? (
          sections.map((s) => (
            <div className="section-card" key={s._id}>
              <b>{s.title}</b>
              <span>{s.lessons.length} lessons</span>
              {s.lessons.map((l) => (
                <div className="lesson-row" key={l._id}>
                  <BookOpen size={16} />
                  {l.title}
                  <small>{l.duration || 0} min</small>
                </div>
              ))}
            </div>
          ))
        ) : (
          <p className="muted">Curriculum is being prepared.</p>
        )}
      </div>
      <aside className="enroll-card">
        <div className="detail-cover">
          <span>LEARNHUB</span>
        </div>
        <div className="price">
          {course.price === 0 ? "Free" : `₹${course.price}`}
        </div>
        <button className="btn btn-primary btn-full" onClick={enroll}>
          Enroll now
        </button>
        {message && <div className="alert">{message}</div>}
        <p className="muted small">
          Paid course checkout is not enabled in this demo.
        </p>
        <div className="included">
          <b>This course includes</b>
          <span>
            <CheckCircle2 /> Lifetime access (demo)
          </span>
          <span>
            <CheckCircle2 /> Progress tracking
          </span>
          <span>
            <CheckCircle2 /> Course assessments
          </span>
        </div>
      </aside>
    </div>
  );
}
