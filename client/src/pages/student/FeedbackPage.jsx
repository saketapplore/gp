import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProject, getFeedback } from "../../store/slices/studentSlice.js"
import { AlertTriangle, BadgeCheck, MessageCircle } from "lucide-react";

const FeedbackPage = () => {

  const dispatch = useDispatch()
  const {project, feedback} = useSelector((state) => state.student);

  useEffect(() => {
    dispatch(fetchProject())
  }, [dispatch])

  useEffect(() => {
    if(project?._id){
      dispatch(getFeedback(project._id))
    }
  }, [dispatch , project])


  const getFeedbackIcon = (type) => {
      if(type === "positive"){
        return <BadgeCheck className="w-6 h-6 text-green-500" />
      }
      if(type === "negative"){
        return <AlertTriangle className="w-6 h-6 text-red-500" />
      }

      return <MessageCircle className="w-6 h-6 text-blue-500" />
  }

  return <>
  
  </>;
};

export default FeedbackPage;
