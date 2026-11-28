import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
export default function InstructorCourse(){
 const {id}=useParams(); const [course,setCourse]=useState(null); const [title,setTitle]=useState(''); const [lessonTitle,setLessonTitle]=useState(''); const [sectionId,setSectionId]=useState(''); const [msg,setMsg]=useState('');
 const load=()=>api.get(`/courses/${id}`).then(r=>{setCourse(r.data);if(r.data.sections[0])setSectionId(r.data.sections[0]._id)});
 useEffect(()=>{load()},[id]);
 async function addSection(e){e.preventDefault();try{await api.post(`/courses/${id}/sections`,{title});setTitle('');setMsg('Section added');load()}catch(e){setMsg(String(e))}}
 async function addLesson(e){e.preventDefault();try{await api.post(`/sections/${sectionId}/lessons`,{title:lessonTitle});setLessonTitle('');setMsg('Lesson added');load()}catch(e){setMsg(String(e))}}
 async function submit(){try{await api.patch(`/courses/${id}/submit`);setMsg('Course submitted for admin approval');load()}catch(e){setMsg(String(e))}}
 if(!course)return <div className="page-container">Loading course…</div>;
 return <div className="page-container"><div className="eyebrow">COURSE BUILDER</div><h1>{course.course.title}</h1><p className="muted">Status: {course.course.status}</p><div className="builder-grid"><form className="content-panel" onSubmit={addSection}><h2>Add a section</h2><label>Section title<input value={title} onChange={e=>setTitle(e.target.value)} required/></label><button className="btn btn-primary">Add section</button></form><form className="content-panel" onSubmit={addLesson}><h2>Add a lesson</h2><label>Choose section<select value={sectionId} onChange={e=>setSectionId(e.target.value)} required>{course.sections.map(s=><option key={s._id} value={s._id}>{s.title}</option>)}</select></label><label>Lesson title<input value={lessonTitle} onChange={e=>setLessonTitle(e.target.value)} required/></label><button className="btn btn-primary" disabled={!sectionId}>Add lesson</button></form></div>{msg&&<div className="alert">{msg}</div>}<div className="content-panel"><h2>Curriculum</h2>{course.sections.map(s=><div className="section-card" key={s._id}><b>{s.title}</b>{s.lessons.map(l=><div className="lesson-row" key={l._id}>{l.title}</div>)}</div>)}<button className="btn btn-primary" onClick={submit}>Submit for approval</button></div></div>
}
