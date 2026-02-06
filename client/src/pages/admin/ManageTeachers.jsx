import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AddTeacher from "../../components/modal/AddTeacher";

const ManageTeachers = () => {
 const { users } = useSelector((state => state.admin));
   const { isCreateTeacherModalOpen } = useSelector((state => state.popup));
   const [showModal, setShowModal] = useState(false);
   const [editingTeacher, setEditingTeacher] = useState(null);
   const [searchTerm, setSearchTerm] = useState("");
   const [filterDepartment, setFilterDepartment] = useState("all");
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [teacherToDelete, setTeacherToDelete] = useState(null);
 
   const [formData, setFormData] = useState({
     name: "",
     email: "",
     department: "",
     experties: "",
     maxStudents: 10,
   })
 
   const dispatch = useDispatch();
 
   const students = useMemo(() => {
     const studentUsers = (users || [])
       .filter(u => u.role?.toLowerCase() === "student");
 
     return studentUsers.map(student => {
       const studentProject = (projects || []).find(
         p => p.student?._id === student._id
       )
       return {
         ...student,
         projectTitle: studentProject?.title || null,
         supervisor: studentProject?.supervisor || null,
         projectStatus: studentProject?.status || null,
       }
     })
 
   }, [users, projects])
 
   useEffect(() => {
     dispatch(getAllUsers());
   }, []);
 
   const departments = useMemo(() => {
     const set = new Set(
       (students || [])
         .map((s) => s.department)
         .filter(Boolean)
     );
 
     return Array.from(set);
   }, [students]);
 
   const filteredStudents = students.filter(student => {
     const matchesSearch =
       (student.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
       (student.email || "").toLowerCase().includes(searchTerm.toLowerCase());
     const matchesFilter = filterDepartment === "all" || student.department === filterDepartment;
     return matchesSearch && matchesFilter
   })
  
  return <></>;
};

export default ManageTeachers;
