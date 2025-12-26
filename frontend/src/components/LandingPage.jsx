import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom"; // <-- for routing

export default function LandingPage() {
  const features = [
    { icon: "🎨", title: "Creative & Design" },
    { icon: "⚙️", title: "Operations" },
    { icon: "📣", title: "Marketing" },
    {
      icon: "📋",
      title: "Project Management",
      path: "/integrations", // <-- added route for this card
    },
    { icon: "✅", title: "Task Management" },
    { icon: "👥", title: "HR" },
    { icon: "💻", title: "IT" },
    { icon: "🔗", title: "More Workflows" },
  ];

  const categories = [
    { title: "Work Management", desc: "Run all aspects of work" },
    { title: "CRM", desc: "Streamline sales processes" },
    { title: "Dev", desc: "Manage product lifecycles" },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col items-center text-center px-4 sm:px-6 md:px-10 py-8 sm:py-12">
      {/* Navigation Bar */}
      <header className="w-full flex flex-wrap justify-between items-center max-w-6xl mb-10 gap-4">
        <div className="text-2xl font-bold text-indigo-600">AutoDocGen</div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-gray-600">
          <a href="#" className="hover:text-black">
            Products
          </a>
          <a href="#" className="hover:text-black">
            Teams
          </a>
          <a href="#" className="hover:text-black">
            Platform
          </a>
          <a href="#" className="hover:text-black">
            Resources
          </a>
          <a href="/documents" className="hover:text-black">My Documents</a>
        </nav>

        {/* CTA Buttons */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
          <Link to="/SignIn">
            <button className="text-gray-600 hover:text-black">Login</button>
          </Link>
          <button className="border border-indigo-500 text-indigo-600 px-4 py-2 rounded-full hover:bg-indigo-50 text-sm sm:text-base">
            Contact Sales
          </button>
          <Link to="/signup">
            <button className="bg-indigo-600 text-white px-5 py-2 rounded-full hover:bg-indigo-700 flex items-center gap-2 text-sm sm:text-base">
              Get Started <ArrowRight size={16} />
            </button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center max-w-3xl text-center mb-10 sm:mb-14">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          Build Faster, Document Smarter.
        </h1>
        <p className="text-gray-600 text-base sm:text-lg max-w-2xl mb-8 sm:mb-10 px-2">
          Automatically create and manage project documents with AI.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
          <Link to="/signup">
            <button className="bg-indigo-600 text-white px-6 sm:px-8 py-3 rounded-full hover:bg-indigo-700 flex items-center justify-center gap-2 text-sm sm:text-base">
              Get Started <ArrowRight size={18} />
            </button>
          </Link>
          <button className="border border-indigo-500 text-indigo-600 px-6 sm:px-8 py-3 rounded-full hover:bg-indigo-50 text-sm sm:text-base">
            Watch Demo
          </button>
        </div>
      </section>

      {/* Category Buttons */}
      <section className="flex flex-wrap justify-center gap-4 mb-10 sm:mb-12">
        {categories.map((c, index) => (
          <div
            key={index}
            className={`${
              index === 0
                ? "bg-indigo-100 border-indigo-200 text-indigo-600"
                : "bg-gray-100 border-gray-200"
            } px-5 sm:px-6 py-3 rounded-xl flex flex-col items-center w-36 sm:w-44 border`}
          >
            <div className="font-semibold mb-1">{c.title}</div>
            <p className="text-xs sm:text-sm text-gray-600 text-center">{c.desc}</p>
          </div>
        ))}
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mb-10 sm:mb-12 px-2">
        {features.map((f, index) => {
          const cardContent = (
            <div
              className="border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-md transition bg-white flex flex-col items-center cursor-pointer hover:-translate-y-1 duration-200"
            >
              <div className="text-3xl sm:text-4xl mb-3">{f.icon}</div>
              <h3 className="text-gray-700 font-medium text-sm sm:text-base">
                {f.title}
              </h3>
            </div>
          );

          // Wrap Project Management in a Link
          return f.path ? (
            <Link key={index} to={f.path}>
              {cardContent}
            </Link>
          ) : (
            <div key={index}>{cardContent}</div>
          );
        })}
      </section>

      {/* Bottom CTA */}
      <section className="flex flex-col items-center mb-8 sm:mb-10">
        <Link to="/signup">
          <button className="bg-indigo-600 text-white px-6 sm:px-8 py-3 rounded-full flex items-center gap-2 hover:bg-indigo-700 text-sm sm:text-base">
            Get Started <ArrowRight size={18} />
          </button>
        </Link>
        <p className="text-gray-500 text-xs sm:text-sm mt-3">
          No credit card needed ✦ Unlimited time on Free plan
        </p>
      </section>
    </div>
  );
}
