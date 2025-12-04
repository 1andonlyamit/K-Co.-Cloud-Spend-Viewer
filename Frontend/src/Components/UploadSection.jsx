import React from 'react';

const UploadSection = ({ isDemoMode, dataLength, onFileUpload }) => {
    return (
        <div className="upload-section">
            <div className="upload-text">
                <h3>CSV Import</h3>
                <p>
                    {isDemoMode
                        ? 'Showing sample cloud spend data.'
                        : `${dataLength} records loaded.`}
                </p>
            </div>
            <label htmlFor="csv-upload" className="upload-btn">
                Import CSV File
                <input
                    id="csv-upload"
                    type="file"
                    accept=".csv"
                    onChange={onFileUpload}
                    style={{ display: 'none' }}
                />
            </label>
        </div>
    );
};

export default UploadSection;