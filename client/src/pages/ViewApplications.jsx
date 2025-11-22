import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const ViewApplications = () => {
  const { backendUrl, companyToken } = useContext(AppContext);

  const [applicants, setApplicants] = useState(false);

  const fetchCompanyJobApplications = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + "/api/company/applicants",
        { headers: { token: companyToken } }
      );

      if (data.success) {
        setApplicants(data.applications.reverse());
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const changeJobApplicationStatus = async (id, status) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/company/change-status",
        { id, status },
        { headers: { token: companyToken } }
      );

      if (data.success) {
        fetchCompanyJobApplications();
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (companyToken) {
      fetchCompanyJobApplications();
    }
  }, [companyToken]);

  // 🔵 Show simple loading text if data not loaded yet
  if (!applicants)
    return (
      <div className="p-10 text-center text-gray-600 text-xl">
        Loading applications...
      </div>
    );

  // 🔵 If loaded but empty
  if (applicants.length === 0)
    return (
      <div className="p-10 text-center text-gray-600 text-xl">
        No applications yet.
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-lg rounded-xl">
      <h2 className="text-2xl font-semibold mb-6">View Job Applications</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Job Title</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Resume</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {applicants
              .filter((item) => item.jobId && item.userId)
              .map((applicant, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{index + 1}</td>

                  <td className="px-4 py-3 flex items-center gap-3">
                    <img
                      src={applicant.userId.image}
                      alt=""
                      className="w-10 h-10 rounded-full"
                    />
                    {applicant.userId.name}
                  </td>

                  <td className="px-4 py-3">{applicant.jobId.title}</td>

                  <td className="px-4 py-3">{applicant.jobId.location}</td>

                  <td className="px-4 py-3 text-blue-600">
                    <a href={applicant.userId.resume} target="_blank">
                      Resume
                    </a>
                  </td>

                  <td className="px-4 py-3">
                    {applicant.status === "Pending" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            changeJobApplicationStatus(
                              applicant._id,
                              "Accepted"
                            )
                          }
                          className="px-3 py-1 bg-green-500 text-white rounded"
                        >
                          Accept
                        </button>

                        <button
                          onClick={() =>
                            changeJobApplicationStatus(
                              applicant._id,
                              "Rejected"
                            )
                          }
                          className="px-3 py-1 bg-red-500 text-white rounded"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded text-white ${
                          applicant.status === "Accepted"
                            ? "bg-green-600"
                            : "bg-red-600"
                        }`}
                      >
                        {applicant.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViewApplications;
