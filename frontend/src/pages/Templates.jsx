import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import { useParams } from "react-router-dom";

const templates = [
    { name: "WBS Template", file: "/templates/WBS_Template_Project.pdf", key: "WBS" },
    { name: "SRS Template", file: "/templates/SRS_Template.pdf", key: "SRS" },
    { name: "Sprint Report", file: "/templates/Sprint_Report_Template.pdf", key: "SprintReport" },
    { name: "Test Case Template", file: "/templates/Test_Case_Template.pdf", key: "TestCase" },
];

const TemplatesPage = () => {
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [searchParams] = useSearchParams();
    const { boardId } = useParams();
    const navigate = useNavigate();

    const handleSelectTemplate = (t) => {
        console.log(boardId);
        setSelectedTemplate(t);
        navigate(`/headings?boardId=${boardId}&templateKey=${t.key}&templateName=${t.name}`);
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h2 className="text-3xl font-bold mb-6">
                Choose Template for Board {boardId ? `(${boardId})` : ""}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {templates.map((t, idx) => (
                    <div key={idx} className={`p-4 bg-white rounded shadow ${selectedTemplate?.key === t.key ? "border-2 border-blue-600" : ""}`}>
                        <h3 className="font-semibold text-lg mb-2">{t.name}</h3>
                        <div className="border rounded overflow-hidden h-64 flex items-center justify-center bg-gray-100">
                            <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                                <Viewer fileUrl={t.file} defaultScale={0.5} theme="light" />
                            </Worker>
                        </div>
                        <div className="mt-2 flex justify-between">
                            <button
                                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                                onClick={() => handleSelectTemplate(t)}
                            >
                                Select Template
                            </button>
                            <a
                                href={t.file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            >
                                Download
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TemplatesPage;
