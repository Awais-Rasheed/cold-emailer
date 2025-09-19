import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Play,
  Users,
  Mail,
  CheckCircle,
  XCircle,
  TrendingUp,
  FileText,
  Save,
  X,
  Edit,
  Trash,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import axios from "axios";
import io from "socket.io-client";

// Connect to backend socket
const socket = io("http://localhost:5000");

function Dashboard() {
  const [emailAccounts, setEmailAccounts] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [selectedAccount, setSelectedAccount] = useState(null);

  // For editing accounts
  const [editingId, setEditingId] = useState(null);
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editDisplayName, setEditDisplayName] = useState("");

  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    sent: 0,
    success: 0,
    bounced: 0,
    pending: 0,
  });

  const [isUploading, setIsUploading] = useState(false);
  const [campaignRunning, setCampaignRunning] = useState(false);
  const [campaigns, setCampaigns] = useState([]);

  const fileInputRef = useRef(null);

  // Fetch email accounts
  const fetchEmailAccounts = async () => {
    const res = await axios.get("http://localhost:5000/api/email-accounts");
    setEmailAccounts(res.data);
  };



useEffect(() => {
  const fetchAllCampaigns = async () => {
    const res = await axios.get("http://localhost:5000/api/campaigns");
    setCampaigns(res.data);
  };
  fetchAllCampaigns();
}, []);

  // Fetch accounts on mount
  useEffect(() => {
    fetchEmailAccounts();
   

    socket.on("campaign-progress", (data) => {
      if (data.stats) setStats(data.stats);
      if (data.leads) setLeads(data.leads);
      if (data.completed) setCampaignRunning(false);
    });

    return () => {
      socket.off("campaign-progress");
    };
  }, []);

  // Upload leads
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/upload-leads",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setLeads(res.data.leads || []);
      setStats((prev) => ({ ...prev, pending: res.data.count || 0 }));
      alert(`Uploaded ${res.data.count} leads`);
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload leads");
    } finally {
      setIsUploading(false);
    }
  };

  // Delete email account
  const handleDeleteEmail = async (id) => {
    if (!window.confirm("Are you sure you want to delete this email?")) return;
    await axios.delete(`http://localhost:5000/api/email-accounts/${id}`);
    fetchEmailAccounts();
  };

  // Start editing
  const handleEditEmail = (account) => {
    setEditingId(account._id);
    setEditEmail(account.email);
    setEditPassword(account.appPassword);
    setEditDisplayName(account.displayName || "");
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditEmail("");
    setEditPassword("");
    setEditDisplayName("");
  };

  // Save edited email
  const handleSaveEdit = async (id) => {
    if (!editEmail || !editPassword) return alert("Fill all fields");
    await axios.put(`http://localhost:5000/api/email-accounts/${id}`, {
      email: editEmail,
      appPassword: editPassword,
      displayName: editDisplayName,
    });
    handleCancelEdit();
    fetchEmailAccounts();
  };

  const handleChooseFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Add email account
  const handleAddEmail = async (e) => {
    e.preventDefault();
    if (!newEmail || !newPassword) return alert("Fill all fields");

    await axios.post("http://localhost:5000/api/add-email", {
      email: newEmail,
      appPassword: newPassword,
      displayName: newDisplayName,
    });

    setNewEmail("");
    setNewPassword("");
    setNewDisplayName("");

    fetchEmailAccounts();
  };

  // Start campaign
  const fetchCampaigns = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/campaigns");
      if (res.data.length) {
        const latestCampaign = res.data[0]; // get most recent campaign
        setLeads(latestCampaign.leads || []);
        setStats(latestCampaign.stats || { sent: 0, success: 0, bounced: 0, pending: 0 });
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
    }
  };
  
  const handleStartCampaign = async () => {
    if (!selectedAccount) {
      return alert("Please select an email account first");
    }
  
    try {
      setCampaignRunning(true);
  
      const res = await axios.post("http://localhost:5000/api/start-campaign", {
        accountId: selectedAccount,
      });
  
      console.log("Campaign created with ID:", res.data.campaignId);
    } catch (err) {
      console.error("Failed to start campaign:", err);
      alert("Failed to start campaign");
      setCampaignRunning(false);
    }
  };

  const updateLeadStatus = async (campaignId, leadEmail, status) => {
    await axios.post("http://localhost:5000/api/update-lead-status", {
      campaignId,
      leadEmail,
      status,
    });
  };
  

  // Chart data
  const pieChartData = [
    { name: "Success", value: stats.success, color: "#10b981" },
    { name: "Sent", value: stats.sent, color: "#3b82f6" },
    { name: "Bounced", value: stats.bounced, color: "#ef4444" },
    { name: "Pending", value: stats.pending, color: "#f59e0b" },
  ];

  const barChartData = [
    { name: "Success", value: stats.success },
    { name: "Sent", value: stats.sent },
    { name: "Bounced", value: stats.bounced },
    { name: "Pending", value: stats.pending },
  ];

  const totalLeads =
    stats.sent + stats.success + stats.bounced + stats.pending;
  const successRate =
    totalLeads > 0 ? ((stats.success / totalLeads) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Email Campaign Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Monitor and manage your email campaigns
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">
                {successRate}%
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Email Accounts */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <Mail className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Email Accounts</h3>
              <p className="text-gray-600 text-sm">Manage sender accounts</p>
            </div>
          </div>

          {/* Add Email Form */}
          <form
            onSubmit={handleAddEmail}
            className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4"
          >
            <input
              type="email"
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
            <input
              type="password"
              placeholder="App Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Display Name"
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
            <button
              type="submit"
              className="col-span-1 md:col-span-3 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700"
            >
              Add Account
            </button>
          </form>

          {/* Account List */}
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Display Name</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {emailAccounts.map((acc) => (
                <tr key={acc._id} className="border-b">
                  <td className="px-4 py-2">
                    {editingId === acc._id ? (
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="border rounded px-2 py-1"
                        />
                        <input
                          type="password"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          className="border rounded px-2 py-1"
                        />
                      </div>
                    ) : (
                      acc.email
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === acc._id ? (
                      <input
                        type="text"
                        value={editDisplayName}
                        onChange={(e) => setEditDisplayName(e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      acc.displayName || "-"
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingId === acc._id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(acc._id)}
                          className="text-green-600 hover:underline"
                        >
                          <Save className="w-4 h-4 inline" /> Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="text-gray-600 hover:underline"
                        >
                          <X className="w-4 h-4 inline" /> Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditEmail(acc)}
                          className="text-blue-600 hover:underline"
                        >
                          <Edit className="w-4 h-4 inline" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteEmail(acc._id)}
                          className="text-red-600 hover:underline"
                        >
                          <Trash className="w-4 h-4 inline" /> Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Upload + Campaign Control */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Upload Card */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Upload className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Upload Leads</h3>
                <p className="text-gray-600 text-sm">
                  Import your contacts from CSV
                </p>
              </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />

              <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
                disabled={isUploading}
              />

              <div className="text-gray-600 mb-2">
                {isUploading
                  ? "Uploading..."
                  : "Drop your CSV file or click to browse"}
              </div>

              <button
                onClick={handleChooseFile}
                className={`px-6 py-2 rounded-lg font-medium ${
                  isUploading
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
                disabled={isUploading}
              >
                {isUploading ? "Processing..." : "Choose File"}
              </button>
            </div>
          </div>

          {/* Campaign Control */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Play className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Campaign Control</h3>
                <p className="text-gray-600 text-sm">
                  Launch your email campaign
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-gray-500 mr-2" />
                  <span>Total Leads</span>
                </div>
                <span className="font-semibold">{totalLeads}</span>
              </div>

              <button
                onClick={handleStartCampaign}
                disabled={!selectedAccount || leads.length === 0 || campaignRunning}
                className={`w-full py-3 px-6 rounded-lg font-medium ${
                  !selectedAccount || leads.length === 0 || campaignRunning
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {campaignRunning ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Campaign Running...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Play className="w-4 h-4 mr-2" />
                    Start Campaign
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

 {/* Campaign Control */}
 <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Play className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Campaign Control</h3>
                <p className="text-gray-600 text-sm">Launch your email campaign</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-gray-500 mr-2" />
                  <span>Total Leads</span>
                </div>
                <span className="font-semibold">{totalLeads}</span>
              </div>

              <select
                value={selectedAccount || ""}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value="" disabled>
                  Select Email Account
                </option>
                {emailAccounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.displayName || acc.email}
                  </option>
                ))}
              </select>

              <button
                onClick={handleStartCampaign}
                disabled={!selectedAccount || leads.length === 0 || campaignRunning}
                className={`w-full py-3 px-6 rounded-lg font-medium ${
                  !selectedAccount || leads.length === 0 || campaignRunning
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {campaignRunning ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Running...
                  </div>
                ) : (
                  "Start Campaign"
                )}
              </button>
            </div>
           {/* Campaign Control */}
           
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[ 
            { label: "Total Sent", value: stats.sent, color: "blue", icon: <Mail className="w-6 h-6 text-blue-600" /> },
            { label: "Successful", value: stats.success, color: "green", icon: <CheckCircle className="w-6 h-6 text-green-600" /> },
            { label: "Bounced", value: stats.bounced, color: "red", icon: <XCircle className="w-6 h-6 text-red-600" /> },
            { label: "Pending", value: stats.pending, color: "yellow", icon: <Users className="w-6 h-6 text-yellow-600" /> }
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-xl shadow-sm border p-6 flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{item.label}</p>
                <p className={`text-3xl font-bold text-${item.color}-600`}>{item.value}</p>
              </div>
              <div className={`w-12 h-12 bg-${item.color}-100 rounded-lg flex items-center justify-center`}>
                {item.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Charts + Leads */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie & Bar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">
                Campaign Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                  >
                    {pieChartData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">Campaign Stats</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Leads Table */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Leads</h3>
              <span className="text-sm text-gray-500">
                {leads.length} total leads
              </span>
            </div>
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase text-xs">
                      Email
                    </th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase text-xs">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {leads.map((lead, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2">{lead.email}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            lead.status === "success"
                              ? "bg-green-100 text-green-800"
                              : lead.status === "bounced"
                              ? "bg-red-100 text-red-800"
                              : lead.status === "sent"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {lead.status || "pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
