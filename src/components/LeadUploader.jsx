import React, { useState } from "react";
import { Button } from "@mui/material";

export default function LeadUploader({ onUpload }) {
  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:5000/api/upload-leads", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    onUpload(data);
  };

  return (
    <div className="flex space-x-3 items-center">
      <input type="file" accept=".csv" onChange={handleChange} />
      <Button variant="contained" color="primary" onClick={handleUpload}>
        Upload Leads
      </Button>
    </div>
  );
}
