import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  ClipboardCheck,
  TrendingUp,
  Plus,
  Check,
} from "lucide-react";
import { useSelector } from "react-redux";
import api from "../services/api";

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <Icon size={19} />
      </div>
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </div>
  );
}
export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const [data, setData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [pending, setPending] = useState([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!user) return;
    const endpoint =
      user.role === "admin"
        ? "/admin/dashboard"
        : user.role === "instructor"
          ? "/instructor/dashboard"
          : "/student/dashboard";
    api
      .get(endpoint)
      .then((r) => setData(r.data))
      .catch((e) => setErr(String(e)));
    if (user.role === "instructor")
      api.get("/instructor/courses").then((r) => setCourses(r.data.courses));
    if (user.role === "admin")
      api.get("/admin/users").then((r) => setCourses(r.data.users));
    if (user.role === "student")
      api
        .get("/enrollments/my-courses")
        .then((r) => setCourses(r.data.enrollments));
  }, [user]);
  if (!user) return null;
  const admin = user.role === "admin",
    instructor = user.role === "instructor";
  async function reviewCourse(id, action) {
    try {
      await api.patch(
        `/courses/${id}/${action}`,
        action === "reject"
          ? { reason: "Please revise the course details and resubmit." }
          : {},
      );
      setPending((items) => items.filter((item) => item._id !== id));
    } catch (e) {
      setErr(String(e));
    }
  }
  return (
    <div className="page-container">
      <div className="dashboard-welcome">
        <div>
          <div className="eyebrow">{user.role.toUpperCase()} WORKSPACE</div>
          <h1>Good to see you, {user.name.split(" ")[0]}.</h1>
          <p className="muted">
            Here is what's happening in your learning space.
          </p>
        </div>
        {instructor && (
          <Link to="/instructor/create" className="btn btn-primary">
            <Plus size={17} /> Create course
          </Link>
        )}
      </div>
      {err && <div className="alert">{err}</div>}
      <div className="stats-grid">
        {admin ? (
          <>
            <Stat icon={Users} label="Total users" value={data?.totalUsers} />
            <Stat
              icon={BookOpen}
              label="Total courses"
              value={data?.totalCourses}
            />
            <Stat
              icon={ClipboardCheck}
              label="Pending approvals"
              value={data?.pendingCourses}
            />
            <Stat
              icon={TrendingUp}
              label="Enrollments"
              value={data?.enrollments}
            />
          </>
        ) : instructor ? (
          <>
            <Stat
              icon={BookOpen}
              label="My courses"
              value={data?.totalCourses}
            />
            <Stat
              icon={Check}
              label="Published"
              value={data?.publishedCourses}
            />
            <Stat
              icon={ClipboardCheck}
              label="Pending review"
              value={data?.pendingCourses}
            />
            <Stat
              icon={Users}
              label="Enrollments"
              value={data?.totalEnrollments}
            />
          </>
        ) : (
          <>
            <Stat
              icon={BookOpen}
              label="Enrolled courses"
              value={data?.totalCourses}
            />
            <Stat
              icon={Check}
              label="Completed"
              value={data?.completedCourses}
            />
            <Stat
              icon={TrendingUp}
              label="In progress"
              value={data?.inProgress}
            />
          </>
        )}
      </div>
      <div className="content-panel">
        <div className="panel-heading">
          <div>
            <h2>
              {admin
                ? "Platform users"
                : instructor
                  ? "Your courses"
                  : "My learning"}
            </h2>
            <p className="muted">
              {admin
                ? "Manage access and review platform members."
                : instructor
                  ? "Manage your course content and approval status."
                  : "Pick up where you left off."}
            </p>
          </div>
          {admin && <span className="pill">Admin</span>}
        </div>
        {admin ? (
          <>
            <h3 className="subheading">Pending course approvals</h3>
            {pending.length ? (
              pending.map((c) => (
                <div className="list-row" key={c._id}>
                  <div className="course-mini">LH</div>
                  <div className="list-grow">
                    <b>{c.title}</b>
                    <small>
                      By {c.instructorId?.name} · {c.category}
                    </small>
                  </div>
                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => reviewCourse(c._id, "approve")}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-light btn-small"
                    onClick={() => reviewCourse(c._id, "reject")}
                  >
                    Reject
                  </button>
                </div>
              ))
            ) : (
              <p className="muted small">
                No courses are waiting for approval.
              </p>
            )}
            <h3 className="subheading">Platform users</h3>
            {courses.map((u) => (
              <div className="list-row" key={u._id}>
                <div className="user-avatar">{u.name?.[0]}</div>
                <div className="list-grow">
                  <b>{u.name}</b>
                  <small>{u.email}</small>
                </div>
                <span className="pill">{u.role}</span>
              </div>
            ))}
          </>
        ) : instructor ? (
          courses.map((c) => (
            <div className="list-row" key={c._id}>
              <div className="course-mini">LH</div>
              <div className="list-grow">
                <b>{c.title}</b>
                <small>{c.category}</small>
              </div>
              <span className={`status status-${c.status}`}>{c.status}</span>
              <Link to={`/instructor/course/${c._id}`} className="text-link">
                Manage
              </Link>
            </div>
          ))
        ) : (
          courses.map((e) => (
            <div className="list-row" key={e._id}>
              <div className="course-mini">LH</div>
              <div className="list-grow">
                <b>{e.courseId?.title}</b>
                <small>{e.courseId?.instructorId?.name || "LearnHub"}</small>
                <div className="progress">
                  <i style={{ width: `${e.progressPercentage}%` }} />
                </div>
              </div>
              <span className="muted small">{e.progressPercentage}%</span>
            </div>
          ))
        )}
        {courses.length === 0 && (
          <div className="empty-state">
            <p>No records to display yet.</p>
            <Link to={admin ? "/courses" : "/courses"} className="text-link">
              Explore LearnHub →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
