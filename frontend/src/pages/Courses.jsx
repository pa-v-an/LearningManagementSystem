import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock3, ArrowUpRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourses } from '../features/store';
export default function Courses() {
 const dispatch = useDispatch(); const { items, loading } = useSelector(s => s.courses);
 const [search, setSearch] = useState('');
 useEffect(() => { dispatch(fetchCourses('')); }, [dispatch]);
 function submit(e) { e.preventDefault(); dispatch(fetchCourses(search)); }
 return <div className="page-container"><div className="page-heading"><div><div className="eyebrow">THE COURSE LIBRARY</div><h1>Explore courses</h1><p className="muted">Find your next skill and start learning at your own pace.</p></div></div>
 <form className="searchbar" onSubmit={submit}><Search size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses by title…"/><button className="btn btn-primary">Search</button></form>
 {loading ? <p>Loading courses…</p> : items.length ? <div className="course-grid">{items.map(c=><Link className="course-card" to={`/courses/${c._id}`} key={c._id}><div className="course-cover"><span>{c.category}</span><div className="cover-symbol">LH</div></div><div className="course-content"><div className="course-meta"><span>{c.level}</span><span>{c.price === 0 ? 'FREE' : `₹${c.price}`}</span></div><h3>{c.title}</h3><p>{c.description}</p><div className="course-footer"><span>By {c.instructorId?.name || 'LearnHub instructor'}</span><ArrowUpRight size={17}/></div></div></Link>)}</div> : <div className="empty-state"><h3>No courses found</h3><p>Try a different search term.</p></div>}
 </div>;
}
