
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Cloud,
  LayoutDashboard,
  FolderOpen,
  UploadCloud,
  FileText,
  Eye,
  RefreshCw,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Search,
  ArrowUpRight,
  HardDrive,
  ShieldCheck,
  MapPin,
  X,
  Menu
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fileInputRef = useRef(null);

  const notify = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch files from Mumbai S3 bucket
  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files from S3");
      }

      const data = await response.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (error) {
      notify(error.message || "Failed to load files", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // Select file
  const selectFile = (file) => {
    if (!file) return;

    setSelectedFile(file);
    setMessage("");
  };

  // Upload file
  const handleUpload = async () => {
    if (!selectedFile) {
      notify("Please select a file first", "error");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API}/api/files/upload`, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      notify("Your file was uploaded successfully!");

      await fetchFiles();
    } catch (error) {
      notify(error.message || "File upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  // View file
  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }

      window.open(result.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      notify(error.message || "Unable to view file", "error");
    }
  };

  // Replication status
  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle2 size={15} />
          Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock3 size={15} />
          Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={15} />
          Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock3 size={15} />
        Checking
      </span>
    );
  };

  // Format file size
  const formatSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Filter files
  const filteredFiles = useMemo(() => {
    return files.filter((file) =>
      file.key?.toLowerCase().includes(search.toLowerCase())
    );
  }, [files, search]);

  const totalSize = files.reduce(
    (total, file) => total + (Number(file.size) || 0),
    0
  );

  const completedFiles = files.filter(
    (file) => file.replicationStatus === "COMPLETED"
  ).length;

  const pendingFiles = files.filter(
    (file) => file.replicationStatus === "PENDING"
  ).length;

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Cloud size={25} />
          </div>
          <div>
            <h2>CloudVault</h2>
            <span>STORAGE PLATFORM</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#files" className="nav-item">
            <FolderOpen size={19} />
            My Files
          </a>

          <a href="#upload" className="nav-item">
            <UploadCloud size={19} />
            Upload Files
          </a>
        </nav>

        <div className="sidebar-storage">
          <div className="storage-icon">
            <ShieldCheck size={21} />
          </div>
          <h3>Cloud Storage</h3>
          <p>Your files are stored securely using Amazon S3.</p>
          <div className="storage-line">
            <span>Storage used</span>
            <span>{formatSize(totalSize)}</span>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">CV</div>
          <div>
            <strong>CloudVault User</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="main-content" id="dashboard">

        {/* Topbar */}
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h3>Cloud Storage Dashboard</h3>
          </div>

          <button
            className="refresh-button"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>
        </header>

        <div className="dashboard-content">

          {/* Welcome section */}
          <section className="welcome-section">
            <div>
              <span className="welcome-tag">CLOUD MANAGEMENT</span>
              <h1>Welcome to CloudVault</h1>
              <p>
                Manage your files and monitor cross-region
                replication in one place.
              </p>
            </div>

            <div className="region-badges">
              <div className="region-badge">
                <span className="region-dot mumbai-dot" />
                <div>
                  <small>SOURCE REGION</small>
                  <strong>Mumbai</strong>
                  <span>ap-south-1</span>
                </div>
              </div>

              <ArrowUpRight className="region-arrow" size={21} />

              <div className="region-badge">
                <span className="region-dot east-dot" />
                <div>
                  <small>DESTINATION</small>
                  <strong>US East</strong>
                  <span>us-east-1</span>
                </div>
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon blue">
                  <FileText size={22} />
                </div>
                <span className="stat-label">TOTAL FILES</span>
              </div>
              <h2>{files.length}</h2>
              <p>Files in Mumbai bucket</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon purple">
                  <HardDrive size={22} />
                </div>
                <span className="stat-label">TOTAL STORAGE</span>
              </div>
              <h2>{formatSize(totalSize)}</h2>
              <p>Combined file size</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon green">
                  <CheckCircle2 size={22} />
                </div>
                <span className="stat-label">REPLICATED</span>
              </div>
              <h2>{completedFiles}</h2>
              <p>Successfully replicated</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon orange">
                  <Clock3 size={22} />
                </div>
                <span className="stat-label">PENDING</span>
              </div>
              <h2>{pendingFiles}</h2>
              <p>Awaiting replication</p>
            </div>

          </section>

          {/* Upload section */}
          <section className="upload-section" id="upload">

            <div className="section-title">
              <div>
                <span className="section-eyebrow">FILE MANAGEMENT</span>
                <h2>Upload your files</h2>
                <p>Store your documents securely in Amazon S3 Mumbai.</p>
              </div>
              <div className="secure-label">
                <ShieldCheck size={17} />
                Secure storage
              </div>
            </div>

            <div
              className={`drop-zone ${dragging ? "dragging" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                selectFile(e.dataTransfer.files[0]);
              }}
            >
              <div className="upload-icon">
                <UploadCloud size={34} />
              </div>

              <h3>Drag and drop your file here</h3>
              <p>Or select a file from your computer</p>

              <input
                ref={fileInputRef}
                id="fileInput"
                type="file"
                hidden
                onChange={(e) => selectFile(e.target.files[0])}
              />

              <button
                className="choose-button"
                onClick={() => fileInputRef.current?.click()}
              >
                <FolderOpen size={17} />
                Browse Files
              </button>

              {selectedFile && (
                <div className="selected-file">
                  <FileText size={19} />
                  <span>{selectedFile.name}</span>
                  <small>{formatSize(selectedFile.size)}</small>
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    aria-label="Remove selected file"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              <button
                className="upload-submit"
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
              >
                <UploadCloud size={18} />
                {uploading ? "Uploading to S3..." : "Upload to Mumbai S3"}
              </button>

              <span className="upload-note">
                Files are uploaded to your configured S3 bucket.
              </span>
            </div>

          </section>

          {/* Messages */}
          {message && (
            <div className={`alert-message ${messageType}`}>
              {messageType === "error" ? (
                <AlertCircle size={19} />
              ) : (
                <CheckCircle2 size={19} />
              )}
              <span>{message}</span>
              <button onClick={() => setMessage("")}>
                <X size={17} />
              </button>
            </div>
          )}

          {/* Files section */}
          <section className="files-section" id="files">

            <div className="files-heading">
              <div>
                <span className="section-eyebrow">YOUR STORAGE</span>
                <h2>Stored Files</h2>
                <p>Files currently available in your Mumbai bucket.</p>
              </div>

              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search files..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="files-card">

              <div className="table-heading">
                <div>
                  <h3>All Files</h3>
                  <span>{filteredFiles.length} files found</span>
                </div>
                <div className="bucket-label">
                  <MapPin size={15} />
                  Mumbai · S3
                </div>
              </div>

              {loading ? (
                <div className="table-empty">
                  <RefreshCw size={28} className="spin" />
                  <p>Loading your files...</p>
                </div>
              ) : filteredFiles.length === 0 ? (
                <div className="table-empty">
                  <div className="empty-icon">
                    <FolderOpen size={32} />
                  </div>
                  <h3>
                    {search ? "No matching files" : "No files found"}
                  </h3>
                  <p>
                    {search
                      ? "Try searching with another filename."
                      : "Upload your first document to get started."}
                  </p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="files-table">
                    <thead>
                      <tr>
                        <th>FILE NAME</th>
                        <th>SIZE</th>
                        <th>REPLICATION STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredFiles.map((file) => (
                        <tr key={file.key}>
                          <td>
                            <div className="table-file">
                              <div className="file-icon">
                                <FileText size={20} />
                              </div>
                              <span title={file.key}>{file.key}</span>
                            </div>
                          </td>

                          <td>{formatSize(file.size)}</td>

                          <td>
                            {getStatus(file.replicationStatus)}
                          </td>

                          <td>
                            <button
                              className="view-button"
                              onClick={() => handleView(file.key)}
                            >
                              <Eye size={16} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          </section>

          {/* Footer */}
          <footer className="dashboard-footer">
            <div>
              <Cloud size={19} />
              <strong>CloudVault</strong>
              <span>Powered by Amazon Web Services</span>
            </div>
            <span>Amazon S3 Cross-Region Replication</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
