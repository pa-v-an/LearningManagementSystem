import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchMe } from "./features/store";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Dashboard from "./pages/Dashboard";
import InstructorCourse from "./pages/InstructorCourse";

function Bootstrap() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);
  return null;
}
function NotFound() {
  return (
    <div className="page-container empty-state">
      <h1>Page not found</h1>
      <a href="/">Return home</a>
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Bootstrap />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:id" element={<CourseDetail />} />
          <Route path="login" element={<Auth mode="login" />} />
          <Route path="register" element={<Auth mode="register" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={["instructor", "admin"]} />}>
            <Route
              path="instructor/course/:id"
              element={<InstructorCourse />}
            />
          </Route>
          <Route element={<ProtectedRoute roles={["instructor", "admin"]} />}>
            <Route path="instructor/create" element={<CreateCourse />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
function CreateCourse() {
  const [dummy] = [];
  return <CreateCourseForm />;
}
function CreateCourseForm() {
  const [form, setForm] = ReactUseState({
    title: "",
    description: "",
    category: "Web Development",
    level: "Beginner",
    price: 0,
  });
  const [msg, setMsg] = ReactUseState("");
  const nav = useNavigateHook();
  async function submit(e) {
    e.preventDefault();
    try {
      const r = await apiCall.post("/courses", form);
      nav(`/instructor/course/${r.data.course._id}`);
    } catch (e) {
      setMsg(String(e));
    }
  }
  return (
    <div className="page-container narrow">
      <div className="eyebrow">INSTRUCTOR STUDIO</div>
      <h1>Create a course</h1>
      <form className="content-panel" onSubmit={submit}>
        <label>
          Course title
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Category
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
        </label>
        <label>
          Level
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>
        <label>
          Price (₹)
          <input
            type="number"
            min="0"
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: Number(e.target.value) })
            }
          />
        </label>
        {msg && <div className="alert">{msg}</div>}
        <button className="btn btn-primary">Create draft</button>
      </form>
    </div>
  );
}
import React, { useState as ReactUseState } from "react";
import { useNavigate as useNavigateHook } from "react-router-dom";
import apiCall from "./services/api";
