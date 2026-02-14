import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchProject } from "../../store/slices/studentSlice.js"

const UploadFiles = () => {
  const dispatch = useDispatch();

  const { project , files } = useSelector(state => state.student);
  const [selectedFiles , setSelectedFiles] = useState([])
  const reportRef = useRef(null);
  const presRef = useRef(null);
  const code = useRef(null);

  useEffect(() => {
    if(!project){
       dispatch(fetchProject())
    }
  }, [dispatch])

  const handleFilePick = (e) => {
    const list = Array.from(e.target.files || [])
    selectedFiles(prev => [...prev , ...list])
    e.target.value = "";
  }

  return <></>;
};

export default UploadFiles;
