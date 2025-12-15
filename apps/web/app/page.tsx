"use client";

import { useState, useEffect, useCallback } from "react";

interface Project {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  config: {
    modelProvider: "local" | "cloud";
    dataRetentionDays: number;
    enableAnalytics: boolean;
  };
  membership: {
    role: "owner" | "admin" | "member" | "viewer";
  };
}

interface Run {
  _id: string;
  input: string;
  output?: string;
  modelUsed: string;
  status: "pending" | "running" | "completed" | "failed";
  createdAt: number;
  user: {
    name: string;
    email: string;
  };
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newProject, setNewProject] = useState({
    name: "",
    slug: "",
    description: "",
    modelProvider: "local" as "local" | "cloud",
  });

  // Mock user ID for demo purposes
  const userId = "demo@example.com";

  const loadProjects = useCallback(() => {
    // In a real app, this would be a Convex query
    // For now, we'll simulate with mock data
    const mockProjects = [
      {
        _id: "project1",
        name: "Demo AI Project",
        slug: "demo-ai-project",
        description: "A sample multi-tenant AI project",
        config: {
          modelProvider: "local" as const,
          dataRetentionDays: 30,
          enableAnalytics: false,
        },
        membership: {
          role: "owner" as const,
        },
      },
    ];

    // Use setTimeout to simulate async operation
    setTimeout(() => {
      setProjects(mockProjects);
      setIsLoading(false);
    }, 1000);
  }, []);

  const loadRuns = useCallback(() => {
    // Mock runs data
    const mockRuns = [
      {
        _id: "run1",
        input: "What is the capital of France?",
        output: "The capital of France is Paris.",
        modelUsed: "qwen-480b-mock",
        status: "completed" as const,
        createdAt: Date.now() - 1000 * 60 * 30, // 30 minutes ago
        user: {
          name: "Demo User",
          email: "demo@example.com",
        },
      },
      {
        _id: "run2",
        input: "Explain quantum computing",
        output: undefined,
        modelUsed: "qwen-480b-mock",
        status: "running" as const,
        createdAt: Date.now() - 1000 * 60 * 5, // 5 minutes ago
        user: {
          name: "Demo User",
          email: "demo@example.com",
        },
      },
    ];

    setRuns(mockRuns);
  }, []);

  useEffect(() => {
    // Initialize projects on mount
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    // Load runs when a project is selected
    if (selectedProject) {
      loadRuns();
    }
  }, [selectedProject, loadRuns]);

  const createProject = async () => {
    try {
      const project: Project = {
        _id: `project${Date.now()}`,
        ...newProject,
        config: {
          modelProvider: newProject.modelProvider,
          dataRetentionDays: 30,
          enableAnalytics: false,
        },
        membership: {
          role: "owner",
        },
      };

      setProjects([...projects, project]);
      setNewProject({
        name: "",
        slug: "",
        description: "",
        modelProvider: "local",
      });
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const createRun = async () => {
    if (!selectedProject) return;

    try {
      const run: Run = {
        _id: `run${Date.now()}`,
        input: "What is 2+2?",
        output: undefined,
        modelUsed: "qwen-480b-mock",
        status: "pending",
        createdAt: Date.now(),
        user: {
          name: "Demo User",
          email: "demo@example.com",
        },
      };

      setRuns([run, ...runs]);
    } catch (error) {
      console.error("Failed to create run:", error);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-50";
      case "running":
        return "text-blue-600 bg-blue-50";
      case "failed":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Multi-Tenant AI Platform
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Signed in as {userId}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Creation Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Create New Project</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Project Name"
              value={newProject.name}
              onChange={(e) =>
                setNewProject({ ...newProject, name: e.target.value })
              }
              className="border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Project Slug"
              value={newProject.slug}
              onChange={(e) =>
                setNewProject({ ...newProject, slug: e.target.value })
              }
              className="border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Description"
              value={newProject.description}
              onChange={(e) =>
                setNewProject({ ...newProject, description: e.target.value })
              }
              className="border rounded px-3 py-2"
            />
            <select
              value={newProject.modelProvider}
              onChange={(e) =>
                setNewProject({
                  ...newProject,
                  modelProvider: e.target.value as "local" | "cloud",
                })
              }
              className="border rounded px-3 py-2"
            >
              <option value="local">Local Model</option>
              <option value="cloud">Cloud Model</option>
            </select>
          </div>
          <button
            onClick={createProject}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create Project
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Projects List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold">Your Projects</h2>
              </div>
              <div className="p-6">
                {projects.length === 0 ? (
                  <p className="text-gray-500">No projects yet.</p>
                ) : (
                  <div className="space-y-3">
                    {projects.map((project) => (
                      <div
                        key={project._id}
                        className={`p-4 border rounded cursor-pointer transition-colors ${
                          selectedProject?._id === project._id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => setSelectedProject(project)}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{project.name}</h3>
                            <p className="text-sm text-gray-600">
                              {project.description}
                            </p>
                            <div className="flex items-center space-x-2 mt-2">
                              <span
                                className={`px-2 py-1 text-xs rounded ${
                                  project.config.modelProvider === "local"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {project.config.modelProvider}
                              </span>
                              <span className="text-xs text-gray-500">
                                {project.membership.role}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Project Details and Runs */}
          <div className="lg:col-span-2">
            {selectedProject ? (
              <div className="space-y-6">
                {/* Project Details */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-semibold">
                        {selectedProject.name}
                      </h2>
                      <p className="text-gray-600">{selectedProject.description}</p>
                    </div>
                    <button
                      onClick={createRun}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      New Run
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Model Provider</h4>
                      <p className="text-gray-600">{selectedProject.config.modelProvider}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Data Retention</h4>
                      <p className="text-gray-600">{selectedProject.config.dataRetentionDays} days</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Analytics</h4>
                      <p className="text-gray-600">
                        {selectedProject.config.enableAnalytics ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Your Role</h4>
                      <p className="text-gray-600">{selectedProject.membership.role}</p>
                    </div>
                  </div>
                </div>

                {/* Runs List */}
                <div className="bg-white rounded-lg shadow">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">Recent Runs</h3>
                  </div>
                  <div className="p-6">
                    {runs.length === 0 ? (
                      <p className="text-gray-500">No runs yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {runs.map((run) => (
                          <div key={run._id} className="border rounded p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <p className="font-medium">{run.input}</p>
                                {run.output && (
                                  <p className="text-sm text-gray-600 mt-1">
                                    {run.output}
                                  </p>
                                )}
                              </div>
                              <span
                                className={`px-2 py-1 text-xs rounded ${getStatusColor(
                                  run.status
                                )}`}
                              >
                                {run.status}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500">
                              <span>Model: {run.modelUsed}</span>
                              <span>{formatDate(run.createdAt)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-500">
                  Select a project to view details and runs.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}