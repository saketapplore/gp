import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardStats } from "../../store/slices/studentSlice";

const StudentDashboard = () => {

  const dispatch = useDispatch()

  const { authUser } = useSelector((state) => state.auth);

  const { dashboardStats } = useSelector((state) => state.student);

  useEffect(() => {
    dispatch(fetchDashboardStats())
  }, [dispatch])

  const project = dashboardStats?.project || {};
  const supervisorName = dashboardStats?.supervisorName || "N/A";
  const upcomingDeadlines = dashboardStats?.upcomingDeadlines || "N/A";
  const topNotifications = dashboardStats?.topNotifications || [];
  const feedbackList = dashboardStats?.feedbackList?.slice(-2).reverse() || [];

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "upcoming":
        return "badge-pending"
        break;
      case "completed":
        return "badge-approved"
        break;
      case "overdue":
        return "badge-rejected"
        break;

      default:
        return "badge-pending"
    }
  }

  return <>

    <div className="space-y-6">

      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {authUser?.name || "Student"}</h1>
        <p className="text-blue-100">Here's your project overview and recent updates</p>
      </div>

      {/* Quick Stats */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <div className="card">
             <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg"> </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Project Title</p>
                    <p className="text=lg font-semibold text-slate-800">{project?.title || "No Project"}</p>
                  </div>
                </div>
          </div>

          <div className="card">
             <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg"> </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Supervisor</p>
                    <p className="text=lg font-semibold text-slate-800">{supervisorName || "N/A"}</p>
                  </div>
                </div>
          </div>

          <div className="card">
             <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg"> </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Next Deadline</p>
                    <p className="text=lg font-semibold text-slate-800">
                     {formatDate(project?.deadline)}
                    </p>
                  </div>
                </div>
          </div>

          <div className="card">
             <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg"> </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Recent Feedbacks</p>
                    <p className="text=lg font-semibold text-slate-800">
                     {
                      feedbackList?.length ? formatDate(feedbackList[0]?.createdAt)
                      : "No feedback yet"
                     }
                    </p>
                  </div>
                </div>
          </div>

      </div>

     {/* Main Content Grid */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           
            {/* Project Overview */}

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Project Overview</h2>
                </div>
                <div className="space-y-4">
                  <div>
                     <label className="text-sm font-medium text-slate-600">Title</label>
                     <p className="text-slate-800 font-medium">{project?.title || "NA"}</p>
                  </div>
                  <div>
                     <label className="text-sm font-medium text-slate-600">Description</label>
                     <p className="text-slate-800 font-medium">{project?.description || "No description provided"}</p>
                  </div>

                  <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-slate-600">Status</label>
                        <span className={`inline-flex items-center px-2
                          py-[2px] rounded-full text-sm font-medium
                          captitalize 
                          ${project?.status ===  "approved"
                           ? "bg-green-100 text-green-800"
                           : project?.status === "pending" ? 
                           "bg-yellow-100 text-yellow-800" :
                            project?. status === "rejected"
                             ? "bg-red-100 text-red-800" 
                             : "bg-green-100 text-gray-800"
                          }`}>
                               {project?.status || "Unknown"}
                        </span>
                  </div>

                  <div>
                    <label className="text-sm font-medium
                    text-slate-600">
                      Submission Deadline
                    </label>
                    <p className="text-slate-800 font-medium">{formatDate(project?.deadline)}</p>
                  </div>

                </div>
            </div>

              
            {/* Latest Feedback */}

            <div  className="card">
              <div className="card-header flex items-center justify-between">
               <h2 className="card">Latest Feedback</h2>
              </div>
            </div>

      </div>
      
    </div>

  </>;
};

export default StudentDashboard;
