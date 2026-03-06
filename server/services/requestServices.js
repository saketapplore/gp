import { SupervisorRequest } from "../models/supervisorRequest.js"
import { User } from "../models/user.js"
import { Project } from "../models/project.js"

export const createRequest = async (requestData) => {
  const existingRequest = await SupervisorRequest.findOne({
    student: requestData.student,
    supervisor: requestData.supervisor,
    status: "pending"
  });

  if (existingRequest) {
    throw new Error("You have already sent a request to this supervisor. Please wait for their response.")
  }

  const request = await SupervisorRequest.create(requestData);
  return await request.save();
}

export const getAllRequests = async (filters) => {
  const requests = await SupervisorRequest.find(filters)
    .populate("student", "name email")
    .populate("supervisor", "name email")
    .sort({ createdAt: -1 })

  const total = await SupervisorRequest.countDocuments(filters);

  return { requests, total }
}

export const acceptRequest = async (requestId, supervisorId) => {
  const request = await SupervisorRequest.findById(requestId)
    .populate(
      "student",
      "name email supervisor"
    )
    .populate("supervisor", "name email assignedStudents maxStudents")

  if (!request) throw new Error("Request not found");

  if (request.supervisor._id.toString() !== supervisorId.toString()) {
    throw new Error("Not authorized to accept this request");
  }
  if (request.status !== "pending") {
    throw new Error("Request has already been processed");
  }

  const supervisor = await User.findById(supervisorId);
  const student = await User.findById(request.student._id);

  if (student.supervisor) {
    throw new Error("Student already has a supervisor assigned.");
  }

  if (!supervisor.hasCapacity()) {
    throw new Error("You have reached your maximum student capacity");
  }

  // Update relationships
  student.supervisor = supervisor._id;
  if (!supervisor.assignedStudents.includes(student._id)) {
    supervisor.assignedStudents.push(student._id);
  }

  // Update Request Status
  request.status = "accepted";

  // Update Project
  const project = await Project.findOne({ student: student._id }).sort({ createdAt: -1 });
  if (project) {
    project.supervisor = supervisor._id;
    // Update project status to approved when proposal is accepted
    if (project.status === "pending") {
      project.status = "approved";
    }
    await project.save();
  }

  await Promise.all([
    student.save(),
    supervisor.save(),
    request.save()
  ]);

  return request;
};

export const rejectRequest = async (requestId, teacherId) => {
  const request = await SupervisorRequest.findById(requestId)
    .populate(
      "student",
      "name email"
    )
    .populate("supervisor", "name email")

  if (!request) throw new Error("Request not found");

  if (request.supervisor._id.toString() !== teacherId.toString()) {
    throw new Error("Not authorized to reject this request");
  }

  if (request.status !== "pending") {
    throw new Error("Request has already been processed");
  }

  request.status = "rejected";
  await request.save()

  return request;

}

/**
 * Sync project statuses for students with accepted requests
 * This ensures that projects are marked as "approved" if their request was accepted
 */
export const syncProjectStatusesForAcceptedRequests = async (supervisorId) => {
  // Find all accepted requests for this supervisor
  const acceptedRequests = await SupervisorRequest.find({
    supervisor: supervisorId,
    status: "accepted"
  }).populate("student", "_id");

  const updatePromises = [];

  for (const request of acceptedRequests) {
    if (request.student && request.student._id) {
      // Find the project for this student
      const project = await Project.findOne({ 
        student: request.student._id,
        supervisor: supervisorId
      }).sort({ createdAt: -1 });

      // If project exists and is still pending, update it to approved
      if (project && project.status === "pending") {
        project.status = "approved";
        updatePromises.push(project.save());
      }
    }
  }

  await Promise.all(updatePromises);
  return updatePromises.length;
}