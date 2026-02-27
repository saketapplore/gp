import * as projectServices from "../services/projectServices.js"
import * as fileServices from "../services/fileServices.js"
import { asyncHandler } from "../middlewares/asyncHandler.js"
import ErrorHandler from "../middlewares/error.js";

// export const getAllProjects = asyncHandler((async (req, res, next) => {
//     const projects = await projectServices.getAllProjects();
//     return res.status(200).json({
//         success: true,
//         data: {projects}
//     })
// }))

export const downloadFile = asyncHandler(async (req, res, next) => {
    const { projectId , fileId } = req.params;
    const user = req.user;

    const project = await projectServices.getProjectById(projectId);
    if(!project) return next(new ErrorHandler("Project not found", 400));

     const userRole = (user.role || "").toLowerCase();
     const userId = user.id || user._id?.toString()
     const hasAccess = userRole === "admin" || 
     project.student._id.toString() === userId ||
     (project.supervisor && project.supervisor._id.toString() === userId)


     if(!hasAccess){
        return next(new ErrorHandler("Not authorized to download file for this project", 403))
     }

     const file = project.files.id(fileId);
     if(!file){
          return next(new ErrorHandler("File not found", 404))
     }

     fileServices.streamDownload(file.fileUrl , res , file.originalName);

})
