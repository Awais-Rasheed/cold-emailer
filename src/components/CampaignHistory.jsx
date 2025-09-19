import React, { useEffect, useState } from "react";
import axios from "axios";

function CampaignHistory() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch campaigns
  const fetchCampaigns = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/campaigns");
      setCampaigns(res.data);
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading campaigns...</p>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Campaign History</h1>

      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Campaign ID</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Email Account</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Total Leads</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Sent</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Success</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Bounced</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Pending</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Created At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {campaigns.map((campaign) => (
              <tr key={campaign._id}>
                <td className="px-4 py-2 text-sm">{campaign._id}</td>
                <td className="px-4 py-2 text-sm">{campaign.displayName || campaign.emailAccount?.email}</td>
                <td className="px-4 py-2 text-sm">{campaign.leads?.length || 0}</td>
                <td className="px-4 py-2 text-sm">{campaign.stats?.sent || 0}</td>
                <td className="px-4 py-2 text-sm">{campaign.stats?.success || 0}</td>
                <td className="px-4 py-2 text-sm">{campaign.stats?.bounced || 0}</td>
                <td className="px-4 py-2 text-sm">{campaign.stats?.pending || 0}</td>
                <td className="px-4 py-2 text-sm">
                  {new Date(campaign.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CampaignHistory;
