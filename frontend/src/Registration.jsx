import { useState } from "react";
import {
  UserRound,
  Building2,
  Eye,
  EyeOff,
  BriefcaseBusiness,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import "./App.css";

const INDUSTRY_PRESETS = [
  "Media & Entertainment",
  "Photography",
  "Graphic Design",
  "Advertising",
  "Music",
  "Marketing"
];

function Registration({ onBack, initialRole = "individual" }) {
  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [industry, setIndustry] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setStatus({ type: "", text: "" });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });
    setLoading(true);

    const url =
      role === "individual"
        ? "http://localhost:5000/api/auth/register/individual"
        : "http://localhost:5000/api/auth/register/organization";

    const data =
      role === "individual"
        ? { fullName: fullName.trim(), email: email.trim(), password }
        : {
            organizationName: organizationName.trim(),
            industry: industry.trim(),
            email: email.trim(),
            password
          };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok) {
        setStatus({
          type: "success",
          text: `${result.message}. You can now sign in with your credentials.`
        });
        setFullName("");
        setOrganizationName("");
        setIndustry("");
        setEmail("");
        setPassword("");
      } else {
        setStatus({
          type: "error",
          text: result.message || "Registration failed. Please check your details."
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Unable to connect to the server. Please make sure the backend is running."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={25} />
          </div>
          <span>
            Talent<span className="brand-highlight">Connect</span>
          </span>
        </div>

        <div className="hero-content">
          <div className="hero-tag">
            <Sparkles size={15} />
            {role === "individual" ? "Join as Creative Talent" : "Join as an Organization"}
          </div>

          <h1>
            {role === "individual" ? (
              <>
                Build Your
                <br />
                Creative <span>Career.</span>
              </>
            ) : (
              <>
                Discover Top
                <br />
                Creative <span>Talent.</span>
              </>
            )}
          </h1>

          <p>
            {role === "individual"
              ? "Create your talent profile, showcase your portfolio, and apply to curated creative opportunities."
              : "Set up your organization account to publish opportunities, review portfolios, and hire standout creators."}
          </p>

          <div className="hero-features">
            {role === "individual" ? (
              <>
                <div><span>✦</span> Curated portfolio showcase</div>
                <div><span>✦</span> One-click role applications</div>
                <div><span>✦</span> Direct messaging with studios</div>
              </>
            ) : (
              <>
                <div><span>✦</span> Publish opportunities in seconds</div>
                <div><span>✦</span> Shortlist & manage applicants</div>
                <div><span>✦</span> Direct outreach to vetted creators</div>
              </>
            )}
          </div>
        </div>

        <div className="left-footer">
          Empowering talent. Creating opportunities.
        </div>
      </div>

      <div className="login-right">
        <div className="login-container">
          <div className="mobile-brand">
            <BriefcaseBusiness size={25} />
            <span>
              Talent<span className="brand-highlight">Connect</span>
            </span>
          </div>

          <button type="button" className="back-login-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to Sign In
          </button>

          <div className="welcome">
            <span className="welcome-label">GET STARTED</span>
            <h2>Create your account</h2>
            <p>
              {role === "individual"
                ? "Register as an individual creator to explore opportunities."
                : "Register your organization to post roles and discover talent."}
            </p>
          </div>

          <form onSubmit={handleRegister}>
            <label className="field-label">Account type</label>

            <div className="role-selection">
              <button
                type="button"
                className={`role-card ${role === "individual" ? "active" : ""}`}
                onClick={() => handleRoleSwitch("individual")}
              >
                <UserRound size={21} />
                <span>Individual</span>
                <small>Showcase your talent</small>
              </button>

              <button
                type="button"
                className={`role-card ${role === "organization" ? "active" : ""}`}
                onClick={() => handleRoleSwitch("organization")}
              >
                <Building2 size={21} />
                <span>Organization</span>
                <small>Find talented people</small>
              </button>
            </div>

            {role === "individual" ? (
              <div className="form-group">
                <label htmlFor="reg-full-name">Full Name</label>
                <input
                  id="reg-full-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  minLength={3}
                  maxLength={50}
                  required
                />
                <span className="field-hint">3 to 50 characters</span>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label htmlFor="reg-org-name">Organization Name</label>
                  <input
                    id="reg-org-name"
                    type="text"
                    placeholder="e.g. PixelFrame Agency"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    minLength={3}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-industry">Industry</label>
                  <input
                    id="reg-industry"
                    type="text"
                    placeholder="e.g. Media & Entertainment"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    minLength={2}
                    maxLength={50}
                    required
                  />
                  <div className="industry-chips">
                    {INDUSTRY_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`industry-chip ${industry === preset ? "active" : ""}`}
                        onClick={() => setIndustry(preset)}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <div className="password-wrapper">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password (min. 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              <span className="field-hint">Minimum 6 characters</span>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : role === "individual"
                  ? "Create Individual Account"
                  : "Create Organization Account"}
              {!loading && <ArrowRight size={18} />}
            </button>

            {status.text && (
              <div className={`status-banner ${status.type}`}>
                {status.type === "success" ? (
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                )}
                <span>{status.text}</span>
              </div>
            )}
          </form>

          <div className="signup-text">
            Already have an account?{" "}
            <button
              type="button"
              className="create-account-link"
              onClick={onBack}
            >
              Sign In
            </button>
          </div>

          <div className="login-footer">
            © 2026 TalentConnect. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Registration;
