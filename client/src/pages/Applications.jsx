import React, { useEffect, useState, useContext } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import moment from "moment";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth, useUser } from "@clerk/clerk-react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const Applications = () => {
  const { user } = useUser();
  const { getToken } = useAuth();

  const [isEdit, setIsEdit] = useState(false);
  const [resume, setResume] = useState(null);

  const {
    backendUrl,
    userData,
    userApplications,
    fetchUserData,
    fetchUserApplications,
  } = useContext(AppContext);

  // ===============================
  // UPDATE RESUME API CALL
  // ===============================
  const updateResume = async () => {
    try {
      if (!resume) return toast.error("Please select a file");

      const formData = new FormData();
      formData.append("resume", resume);

      const token = await getToken();

      const { data } = await axios.post(
        backendUrl + "/api/users/update-resume",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.success) {
        toast.success("Resume updated successfully");
        await fetchUserData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }

    setIsEdit(false);
    setResume(null);
  };

  // Fetch user applied jobs
  useEffect(() => {
    if (user) {
      fetchUserApplications();
    }
  }, [user]);

  return (
    <>
      <Navbar />

      <div className="container px-4 min-h-[65vh] 2xl:px-20 mx-auto my-10">
        {/* ===============================
             RESUME SECTION
        ================================ */}
        <h2 className="text-xl font-semibold">Your Resume</h2>

        <div className="flex gap-2 mb-6 mt-3">
          {(isEdit || (userData && !userData.resume)) ? (
            <>
              <label className="flex items-center" htmlFor="resumeUpload">
                <p className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg mr-2">
                  {resume ? resume.name : "Upload Resume"}
                </p>

                <input
                  id="resumeUpload"
                  onChange={(e) => setResume(e.target.files[0])}
                  accept="application/pdf"
                  type="file"
                  hidden
                />

                <img src={assets.profile_upload_icon} alt="upload" />
              </label>

              <button
                onClick={updateResume}
                className="bg-green-100 border border-green-400 rounded-lg px-4 py-2"
              >
                Save
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <a
                href={userData?.resume}
                target="_blank"
                className="text-blue-600 bg-blue-100 px-4 py-2 rounded-lg"
              >
                Resume
              </a>

              <button
                onClick={() => setIsEdit(true)}
                className="text-gray-500 border border-gray-300 rounded-lg px-4 py-2"
              >
                Edit
              </button>
            </div>
          )}
        </div>

        {/* ===============================
             JOBS APPLIED SECTION
        ================================ */}
        <h2 className="text-xl font-semibold mb-4">Jobs Applied</h2>

        <table className="min-w-full bg-white border rounded-lg">
          <thead>
            <tr>
              <th className="py-3 px-4 border-b text-left">Company</th>
              <th className="py-3 px-4 border-b text-left">Job Title</th>
              <th className="py-3 px-4 border-b text-left max-sm:hidden">
                Location
              </th>
              <th className="py-3 px-4 border-b text-left max-sm:hidden">
                Date
              </th>
              <th className="py-3 px-4 border-b text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {userApplications.map((job, index) => (
              <tr key={index}>
                {/* Company */}
                <td className="py-3 px-4 flex items-center gap-2 border-b">
                  <img
                    className="w-8 h-8"
                    src={job.companyId.image}
                    alt="logo"
                  />
                  {job.companyId.name}
                </td>

                {/* Job Title */}
                <td className="py-2 px-4 border-b">{job.jobId.title}</td>

                {/* Location */}
                <td className="py-2 px-4 border-b max-sm:hidden">
                  {job.jobId.location}
                </td>

                {/* Proper Date Parsing */}
                <td className="py-2 px-4 border-b max-sm:hidden">
                  {moment(job.date).format("DD MMM, YYYY")}
                </td>

                {/* Status */}
                <td className="py-2 px-4 border-b">
                  <span
                    className={`${
                      job.status === "Accepted"
                        ? "bg-green-100 text-green-600"
                        : job.status === "Rejected"
                        ? "bg-red-100 text-red-600"
                        : "bg-yellow-100 text-yellow-600"
                    } px-3 py-1.5 rounded-full text-sm`}
                  >
                    {job.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Footer />
    </>
  );
};

export default Applications;
