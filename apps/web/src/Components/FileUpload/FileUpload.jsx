import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsFillArrowLeftCircleFill } from 'react-icons/bs';
import { FaCloudUploadAlt, FaFile, FaImage, FaTimes, FaCheck, FaSpinner } from 'react-icons/fa';
import './FileUpload.scss';
import Navbarr from '../Navbar/Navbar';
import { uploadsApi } from '../../api/uploadsApi';
import bgFileUpload from '../../images/bg_file_upload.jpg';

// Convert bytes to readable format (eg: 5 MB)
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const kilobyte = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(kilobyte));
  return parseFloat((bytes / Math.pow(kilobyte, index)).toFixed(2)) + ' ' + sizes[index];
};

// Component to display each uploaded file
const FileItem = ({ file, uploadProgress, onRemove }) => {
  // Choose icon based on file type
  const fileIcon = file.type.startsWith('image/')
    ? <FaImage className="file-icon image" />
    : <FaFile className="file-icon document" />;

  return (
    <div className="file-item">
      <div className="file-info">
        {fileIcon}
        <div className="file-details">
          <span className="file-name">{file.name}</span>
          <span className="file-size">{formatFileSize(file.size)}</span>
          <span className="file-date">{file.uploadedAt.toLocaleDateString()}</span>
        </div>
      </div>

      <div className="file-actions">
         {/* Show spinner while uploading */}
        {file.status === 'uploading' && (
          <div className="upload-progress">
            <FaSpinner className="spinner" />
            <span>{Math.round(uploadProgress[file.id] || 0)}%</span>
          </div>
        )}

        {/* Show checkmark when done */}
        {file.status === 'success' && <FaCheck className="success-icon" />}

        {/* Show error message if failed */}
        {file.status === 'error' && (
          <div className="error-info">
            <span className="error-message">{file.error}</span>
            <FaTimes className="error-icon" />
          </div>
        )}

        {/* Remove button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(file.id);
          }}
          className="remove-btn"
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

const FileUpload = ({
  onFileUpload,
  acceptedTypes = ['image/*', '.pdf', '.doc', '.docx'],
  maxSize = 5,
  multiple = false
}) => {
  const navigate = useNavigate();
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const fileInputRef = useRef(null);

  // Handle drag events (when user drags file over drop zone)
  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.type === 'dragenter' || event.type === 'dragover') {
      setIsDragActive(true);
    } else if (event.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);

    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      processFiles(event.dataTransfer.files);
    }
  };

  // Validate and upload files
  const processFiles = async (fileList) => {
    const filesArray = Array.from(fileList);
    const validFiles = [];

    // Check each file
    for (const file of filesArray) {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        alert(`${file.name}: File is too large. Maximum size is ${maxSize}MB`);
        continue;
      }

      // Check file type
      const isValidType = acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return file.name.toLowerCase().endsWith(type);
        }
        return file.type.match(type);
      });

      if (!isValidType) {
        alert(`${file.name}: File type is not accepted`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    // Clear previous files if not allowing multiple
    if (!multiple) {
      setUploadedFiles([]);
    }

    // Upload each valid file
    for (const file of validFiles) {
      const fileId = Date.now() + Math.random();

      // Add file to list with "uploading" status
      const newFile = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date(),
        status: 'uploading'
      };

      setUploadedFiles(previousFiles => {
        const updatedFiles = [...previousFiles, newFile];
        if (onFileUpload) onFileUpload(updatedFiles);
        return updatedFiles;
      });

      try {
        // Upload the file via backend API (S3)
        const uploaded = await uploadsApi.upload(file, 'DOCUMENT', (percent) => {
          setUploadProgress(prev => ({ ...prev, [fileId]: percent }));
        });

        // Update status to "success"
        setUploadedFiles(previousFiles => {
          const updatedFiles = previousFiles.map(f =>
            f.id === fileId ? { ...f, serverId: uploaded.id, url: uploaded.s3Url, status: 'success' } : f
          );
          if (onFileUpload) onFileUpload(updatedFiles);
          return updatedFiles;
        });
      } catch (error) {
        // Update status to "error"
        setUploadedFiles(previousFiles => {
          const updatedFiles = previousFiles.map(f =>
            f.id === fileId ? { ...f, status: 'error', error: error.message } : f
          );
          if (onFileUpload) onFileUpload(updatedFiles);
          return updatedFiles;
        });
      }
    }
  };

  // Remove file from list
  const removeFile = (fileId) => {
    const updatedFiles = uploadedFiles.filter(file => file.id !== fileId);
    setUploadedFiles(updatedFiles);
    if (onFileUpload) onFileUpload(updatedFiles);
  };

  return (
    <>
      <Navbarr />
      <section
        className="file-upload-page bg-cover bg-fixed overlay-gradient"
        style={{ backgroundImage: `url(${bgFileUpload})` }}
      >
        <div className="container">
          {/* Back button */}
          <div className="upload-header">
            <button onClick={() => navigate('/')} className="back-button">
              <BsFillArrowLeftCircleFill /> Back
            </button>
          </div>

          <div className="upload-content">
            <div className="file-upload-container">
              {/* Title */}
              <div className="upload-header">
                <h2 className="upload-title">File Upload</h2>
                <p className="upload-subtitle">Upload your fitness documents and progress photos</p>
              </div>

              {/* Drop zone */}
              <div
                className={`upload-area ${isDragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple={multiple}
                  accept={acceptedTypes.join(',')}
                  onChange={(e) => e.target.files?.[0] && processFiles(e.target.files)}
                  style={{ display: 'none' }}
                />

                <div className="upload-content">
                  <FaCloudUploadAlt className="upload-icon" />
                  <h3>Upload Files</h3>
                  <p>Drag and drop files here, or click to browse</p>
                  <div className="upload-info">
                    <span>Max size: {maxSize}MB</span>
                    <span>Accepted: {acceptedTypes.join(', ')}</span>
                  </div>
                </div>
              </div>

              {/* List of uploaded files */}
              {uploadedFiles.length > 0 && (
                <div className="uploaded-files">
                  <h4>Uploaded Files</h4>
                  <div className="files-list">
                    {uploadedFiles.map((file) => (
                      <FileItem
                        key={file.id}
                        file={file}
                        uploadProgress={uploadProgress}
                        onRemove={removeFile}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FileUpload;