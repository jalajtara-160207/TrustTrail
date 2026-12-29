
import { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  Shield,
  LockKeyhole,
  Mail,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ScanLine,
  UserRound,
} from "lucide-react";

import {
  requestRegisterOtp,
  verifyRegisterOtp,
  requestLoginOtp,
  verifyLoginOtp,
} from "../services/auth";

export default function Auth({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState("email");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const otpInputRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (step === "otp") {
      otpInputRefs.current[0]?.focus();
    }
  }, [step]);

  function changeMode(nextMode) {
    setMode(nextMode);
    setStep("email");
    setOtp("");
    setError("");
    setSuccess("");
    setVerified(false);
    setVerifying(false);
    setCountdown(0);
  }

  async function handleRequestOtp(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim().replace(/\s+/g, " ");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "register" && cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    setLoading(true);

    try {
      if (mode === "register") {
        await requestRegisterOtp(cleanName, cleanEmail);
      } else {
        await requestLoginOtp(cleanEmail);
      }

      setEmail(cleanEmail);
      setStep("otp");
      setOtp("");
      setCountdown(60);
      setSuccess("Verification code sent to your email.");
    } catch (err) {
      setError(err.message || "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    setVerifying(true);

    try {
      const response =
        mode === "register"
          ? await verifyRegisterOtp(fullName.trim(), email, otp)
          : await verifyLoginOtp(email, otp);

      setVerifying(false);
      setVerified(true);
      setSuccess("Email verified successfully!");

      const user = response.user || response;

      setTimeout(() => {
        if (typeof onAuthenticated === "function") {
          onAuthenticated(user);
        }
      }, 900);
    } catch (err) {
      setVerifying(false);
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (countdown > 0 || loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "register") {
        await requestRegisterOtp(fullName.trim(), email);
      } else {
        await requestLoginOtp(email);
      }

      setOtp("");
      setCountdown(60);
      setSuccess("A new verification code has been sent.");
    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07111f] px-4 py-10 text-white">
      <style>{`
        @keyframes orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse-ring {
          0% { transform: scale(.75); opacity: .65; }
          100% { transform: scale(1.45); opacity: 0; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes unlock {
          0% { transform: scale(.85); opacity: .4; }
          100% { transform: scale(1); opacity: 1; }
        }

        .shield-float {
          animation: float 4s ease-in-out infinite;
        }

        .orbit-ring {
          animation: orbit 18s linear infinite;
        }

        .pulse-ring {
          animation: pulse-ring 2.4s ease-out infinite;
        }

        .unlock-animation {
          animation: unlock .45s ease-out;
        }

        @keyframes shieldVerify {
          0%, 100% {
            transform: translateY(0) scale(1) rotate(0deg);
            box-shadow: 0 0 35px rgba(34,211,238,.18);
          }
          25% {
            transform: translateY(-7px) scale(1.07) rotate(-4deg);
            box-shadow: 0 0 65px rgba(34,211,238,.48);
          }
          50% {
            transform: translateY(0) scale(1.02) rotate(0deg);
            box-shadow: 0 0 85px rgba(34,211,238,.62);
          }
          75% {
            transform: translateY(-4px) scale(1.05) rotate(4deg);
            box-shadow: 0 0 65px rgba(34,211,238,.42);
          }
        }

        @keyframes scanBeam {
          0% { transform: translateY(-55px); opacity: 0; }
          20% { opacity: .95; }
          80% { opacity: .95; }
          100% { transform: translateY(55px); opacity: 0; }
        }

        @keyframes verifyOrbit {
          from { transform: rotate(0deg) scale(1); }
          to { transform: rotate(360deg) scale(1); }
        }

        @keyframes verifyPulse {
          0% { transform: scale(.72); opacity: .85; }
          100% { transform: scale(1.55); opacity: 0; }
        }

        .shield-verifying {
          animation: shieldVerify 1.15s ease-in-out infinite;
          border-color: rgba(103,232,249,.9);
          background: rgba(8,145,178,.24);
        }

        .orbit-verifying {
          animation: verifyOrbit 2.8s linear infinite;
        }

        .pulse-verifying {
          animation: verifyPulse .9s ease-out infinite;
          border-color: rgba(103,232,249,.85);
        }

        .shield-scan-beam {
          position: absolute;
          left: 8%;
          right: 8%;
          top: 50%;
          height: 2px;
          border-radius: 999px;
          background: #a5f3fc;
          box-shadow: 0 0 12px 3px rgba(34,211,238,.8);
          animation: scanBeam .85s ease-in-out infinite;
          pointer-events: none;
        }
        .neural-network-bg {
          z-index: 0;
          opacity: 0.72;
        }

        .neural-edges line {
          stroke: url(#trusttrailEdgeGradient);
          stroke-width: 1.05;
          stroke-opacity: 0.48;
        }

        .neural-node {
          opacity: 0.5;
          animation: neuralPulse 3.8s ease-in-out infinite;
        }

        .neural-data-pulses circle {
          fill: #a5f3fc;
          filter: drop-shadow(0 0 7px #22d3ee);
        }

        @keyframes neuralPulse {
          0%, 100% { opacity: 0.28; r: 2.5px; }
          50% { opacity: 0.95; r: 5px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .neural-node,
          .orbit-ring,
          .pulse-ring,
          .shield-float {
            animation: none !important;
          }
        }

      `}</style>

      <svg
        className="neural-network-bg pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="trusttrailNodeGradient">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="55%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </radialGradient>
          <filter id="trusttrailNodeGlow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="trusttrailEdgeGradient">
            <stop offset="0%" stopColor="#0e7490" stopOpacity=".12" />
            <stop offset="50%" stopColor="#67e8f9" stopOpacity=".58" />
            <stop offset="100%" stopColor="#0e7490" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <g className="neural-edges">
          <line x1="38" y1="35" x2="152" y2="35" />
<line x1="38" y1="35" x2="266" y2="35" />
<line x1="38" y1="35" x2="81" y2="147" />
<line x1="38" y1="35" x2="195" y2="147" />
<line x1="152" y1="35" x2="266" y2="35" />
<line x1="152" y1="35" x2="380" y2="35" />
<line x1="152" y1="35" x2="81" y2="147" />
<line x1="152" y1="35" x2="195" y2="147" />
<line x1="152" y1="35" x2="309" y2="147" />
<line x1="266" y1="35" x2="380" y2="35" />
<line x1="266" y1="35" x2="494" y2="35" />
<line x1="266" y1="35" x2="195" y2="147" />
<line x1="266" y1="35" x2="309" y2="147" />
<line x1="266" y1="35" x2="423" y2="147" />
<line x1="380" y1="35" x2="494" y2="35" />
<line x1="380" y1="35" x2="608" y2="35" />
<line x1="380" y1="35" x2="309" y2="147" />
<line x1="380" y1="35" x2="423" y2="147" />
<line x1="380" y1="35" x2="537" y2="147" />
<line x1="494" y1="35" x2="608" y2="35" />
<line x1="494" y1="35" x2="722" y2="35" />
<line x1="494" y1="35" x2="423" y2="147" />
<line x1="494" y1="35" x2="537" y2="147" />
<line x1="494" y1="35" x2="651" y2="147" />
<line x1="608" y1="35" x2="722" y2="35" />
<line x1="608" y1="35" x2="836" y2="35" />
<line x1="608" y1="35" x2="537" y2="147" />
<line x1="608" y1="35" x2="651" y2="147" />
<line x1="608" y1="35" x2="765" y2="147" />
<line x1="722" y1="35" x2="836" y2="35" />
<line x1="722" y1="35" x2="950" y2="35" />
<line x1="722" y1="35" x2="651" y2="147" />
<line x1="722" y1="35" x2="765" y2="147" />
<line x1="722" y1="35" x2="879" y2="147" />
<line x1="836" y1="35" x2="950" y2="35" />
<line x1="836" y1="35" x2="1064" y2="35" />
<line x1="836" y1="35" x2="765" y2="147" />
<line x1="836" y1="35" x2="879" y2="147" />
<line x1="836" y1="35" x2="993" y2="147" />
<line x1="950" y1="35" x2="1064" y2="35" />
<line x1="950" y1="35" x2="1178" y2="35" />
<line x1="950" y1="35" x2="879" y2="147" />
<line x1="950" y1="35" x2="993" y2="147" />
<line x1="950" y1="35" x2="1107" y2="147" />
<line x1="1064" y1="35" x2="1178" y2="35" />
<line x1="1064" y1="35" x2="1292" y2="35" />
<line x1="1064" y1="35" x2="993" y2="147" />
<line x1="1064" y1="35" x2="1107" y2="147" />
<line x1="1064" y1="35" x2="1221" y2="147" />
<line x1="1178" y1="35" x2="1292" y2="35" />
<line x1="1178" y1="35" x2="1406" y2="35" />
<line x1="1178" y1="35" x2="1107" y2="147" />
<line x1="1178" y1="35" x2="1221" y2="147" />
<line x1="1178" y1="35" x2="1335" y2="147" />
<line x1="1292" y1="35" x2="1406" y2="35" />
<line x1="1292" y1="35" x2="1221" y2="147" />
<line x1="1292" y1="35" x2="1335" y2="147" />
<line x1="1292" y1="35" x2="1449" y2="147" />
<line x1="1406" y1="35" x2="1335" y2="147" />
<line x1="1406" y1="35" x2="1449" y2="147" />
<line x1="81" y1="147" x2="195" y2="147" />
<line x1="81" y1="147" x2="309" y2="147" />
<line x1="81" y1="147" x2="38" y2="259" />
<line x1="81" y1="147" x2="152" y2="259" />
<line x1="195" y1="147" x2="309" y2="147" />
<line x1="195" y1="147" x2="423" y2="147" />
<line x1="195" y1="147" x2="38" y2="259" />
<line x1="195" y1="147" x2="152" y2="259" />
<line x1="195" y1="147" x2="266" y2="259" />
<line x1="309" y1="147" x2="423" y2="147" />
<line x1="309" y1="147" x2="537" y2="147" />
<line x1="309" y1="147" x2="152" y2="259" />
<line x1="309" y1="147" x2="266" y2="259" />
<line x1="309" y1="147" x2="380" y2="259" />
<line x1="423" y1="147" x2="537" y2="147" />
<line x1="423" y1="147" x2="651" y2="147" />
<line x1="423" y1="147" x2="266" y2="259" />
<line x1="423" y1="147" x2="380" y2="259" />
<line x1="423" y1="147" x2="494" y2="259" />
<line x1="537" y1="147" x2="651" y2="147" />
<line x1="537" y1="147" x2="765" y2="147" />
<line x1="537" y1="147" x2="380" y2="259" />
<line x1="537" y1="147" x2="494" y2="259" />
<line x1="537" y1="147" x2="608" y2="259" />
<line x1="651" y1="147" x2="765" y2="147" />
<line x1="651" y1="147" x2="879" y2="147" />
<line x1="651" y1="147" x2="494" y2="259" />
<line x1="651" y1="147" x2="608" y2="259" />
<line x1="651" y1="147" x2="722" y2="259" />
<line x1="765" y1="147" x2="879" y2="147" />
<line x1="765" y1="147" x2="993" y2="147" />
<line x1="765" y1="147" x2="608" y2="259" />
<line x1="765" y1="147" x2="722" y2="259" />
<line x1="765" y1="147" x2="836" y2="259" />
<line x1="879" y1="147" x2="993" y2="147" />
<line x1="879" y1="147" x2="1107" y2="147" />
<line x1="879" y1="147" x2="722" y2="259" />
<line x1="879" y1="147" x2="836" y2="259" />
<line x1="879" y1="147" x2="950" y2="259" />
<line x1="993" y1="147" x2="1107" y2="147" />
<line x1="993" y1="147" x2="1221" y2="147" />
<line x1="993" y1="147" x2="836" y2="259" />
<line x1="993" y1="147" x2="950" y2="259" />
<line x1="993" y1="147" x2="1064" y2="259" />
<line x1="1107" y1="147" x2="1221" y2="147" />
<line x1="1107" y1="147" x2="1335" y2="147" />
<line x1="1107" y1="147" x2="950" y2="259" />
<line x1="1107" y1="147" x2="1064" y2="259" />
<line x1="1107" y1="147" x2="1178" y2="259" />
<line x1="1221" y1="147" x2="1335" y2="147" />
<line x1="1221" y1="147" x2="1449" y2="147" />
<line x1="1221" y1="147" x2="1064" y2="259" />
<line x1="1221" y1="147" x2="1178" y2="259" />
<line x1="1221" y1="147" x2="1292" y2="259" />
<line x1="1335" y1="147" x2="1449" y2="147" />
<line x1="1335" y1="147" x2="1178" y2="259" />
<line x1="1335" y1="147" x2="1292" y2="259" />
<line x1="1335" y1="147" x2="1406" y2="259" />
<line x1="1449" y1="147" x2="1292" y2="259" />
<line x1="1449" y1="147" x2="1406" y2="259" />
<line x1="38" y1="259" x2="152" y2="259" />
<line x1="38" y1="259" x2="266" y2="259" />
<line x1="38" y1="259" x2="81" y2="371" />
<line x1="38" y1="259" x2="195" y2="371" />
<line x1="152" y1="259" x2="266" y2="259" />
<line x1="152" y1="259" x2="380" y2="259" />
<line x1="152" y1="259" x2="81" y2="371" />
<line x1="152" y1="259" x2="195" y2="371" />
<line x1="152" y1="259" x2="309" y2="371" />
<line x1="266" y1="259" x2="380" y2="259" />
<line x1="266" y1="259" x2="494" y2="259" />
<line x1="266" y1="259" x2="195" y2="371" />
<line x1="266" y1="259" x2="309" y2="371" />
<line x1="266" y1="259" x2="423" y2="371" />
<line x1="380" y1="259" x2="494" y2="259" />
<line x1="380" y1="259" x2="608" y2="259" />
<line x1="380" y1="259" x2="309" y2="371" />
<line x1="380" y1="259" x2="423" y2="371" />
<line x1="380" y1="259" x2="537" y2="371" />
<line x1="494" y1="259" x2="608" y2="259" />
<line x1="494" y1="259" x2="722" y2="259" />
<line x1="494" y1="259" x2="423" y2="371" />
<line x1="494" y1="259" x2="537" y2="371" />
<line x1="494" y1="259" x2="651" y2="371" />
<line x1="608" y1="259" x2="722" y2="259" />
<line x1="608" y1="259" x2="836" y2="259" />
<line x1="608" y1="259" x2="537" y2="371" />
<line x1="608" y1="259" x2="651" y2="371" />
<line x1="608" y1="259" x2="765" y2="371" />
<line x1="722" y1="259" x2="836" y2="259" />
<line x1="722" y1="259" x2="950" y2="259" />
<line x1="722" y1="259" x2="651" y2="371" />
<line x1="722" y1="259" x2="765" y2="371" />
<line x1="722" y1="259" x2="879" y2="371" />
<line x1="836" y1="259" x2="950" y2="259" />
<line x1="836" y1="259" x2="1064" y2="259" />
<line x1="836" y1="259" x2="765" y2="371" />
<line x1="836" y1="259" x2="879" y2="371" />
<line x1="836" y1="259" x2="993" y2="371" />
<line x1="950" y1="259" x2="1064" y2="259" />
<line x1="950" y1="259" x2="1178" y2="259" />
<line x1="950" y1="259" x2="879" y2="371" />
<line x1="950" y1="259" x2="993" y2="371" />
<line x1="950" y1="259" x2="1107" y2="371" />
<line x1="1064" y1="259" x2="1178" y2="259" />
<line x1="1064" y1="259" x2="1292" y2="259" />
<line x1="1064" y1="259" x2="993" y2="371" />
<line x1="1064" y1="259" x2="1107" y2="371" />
<line x1="1064" y1="259" x2="1221" y2="371" />
<line x1="1178" y1="259" x2="1292" y2="259" />
<line x1="1178" y1="259" x2="1406" y2="259" />
<line x1="1178" y1="259" x2="1107" y2="371" />
<line x1="1178" y1="259" x2="1221" y2="371" />
<line x1="1178" y1="259" x2="1335" y2="371" />
<line x1="1292" y1="259" x2="1406" y2="259" />
<line x1="1292" y1="259" x2="1221" y2="371" />
<line x1="1292" y1="259" x2="1335" y2="371" />
<line x1="1292" y1="259" x2="1449" y2="371" />
<line x1="1406" y1="259" x2="1335" y2="371" />
<line x1="1406" y1="259" x2="1449" y2="371" />
<line x1="81" y1="371" x2="195" y2="371" />
<line x1="81" y1="371" x2="309" y2="371" />
<line x1="81" y1="371" x2="38" y2="483" />
<line x1="81" y1="371" x2="152" y2="483" />
<line x1="195" y1="371" x2="309" y2="371" />
<line x1="195" y1="371" x2="423" y2="371" />
<line x1="195" y1="371" x2="38" y2="483" />
<line x1="195" y1="371" x2="152" y2="483" />
<line x1="195" y1="371" x2="266" y2="483" />
<line x1="309" y1="371" x2="423" y2="371" />
<line x1="309" y1="371" x2="537" y2="371" />
<line x1="309" y1="371" x2="152" y2="483" />
<line x1="309" y1="371" x2="266" y2="483" />
<line x1="309" y1="371" x2="380" y2="483" />
<line x1="423" y1="371" x2="537" y2="371" />
<line x1="423" y1="371" x2="651" y2="371" />
<line x1="423" y1="371" x2="266" y2="483" />
<line x1="423" y1="371" x2="380" y2="483" />
<line x1="423" y1="371" x2="494" y2="483" />
<line x1="537" y1="371" x2="651" y2="371" />
<line x1="537" y1="371" x2="765" y2="371" />
<line x1="537" y1="371" x2="380" y2="483" />
<line x1="537" y1="371" x2="494" y2="483" />
<line x1="537" y1="371" x2="608" y2="483" />
<line x1="651" y1="371" x2="765" y2="371" />
<line x1="651" y1="371" x2="879" y2="371" />
<line x1="651" y1="371" x2="494" y2="483" />
<line x1="651" y1="371" x2="608" y2="483" />
<line x1="651" y1="371" x2="722" y2="483" />
<line x1="765" y1="371" x2="879" y2="371" />
<line x1="765" y1="371" x2="993" y2="371" />
<line x1="765" y1="371" x2="608" y2="483" />
<line x1="765" y1="371" x2="722" y2="483" />
<line x1="765" y1="371" x2="836" y2="483" />
<line x1="879" y1="371" x2="993" y2="371" />
<line x1="879" y1="371" x2="1107" y2="371" />
<line x1="879" y1="371" x2="722" y2="483" />
<line x1="879" y1="371" x2="836" y2="483" />
<line x1="879" y1="371" x2="950" y2="483" />
<line x1="993" y1="371" x2="1107" y2="371" />
<line x1="993" y1="371" x2="1221" y2="371" />
<line x1="993" y1="371" x2="836" y2="483" />
<line x1="993" y1="371" x2="950" y2="483" />
<line x1="993" y1="371" x2="1064" y2="483" />
<line x1="1107" y1="371" x2="1221" y2="371" />
<line x1="1107" y1="371" x2="1335" y2="371" />
<line x1="1107" y1="371" x2="950" y2="483" />
<line x1="1107" y1="371" x2="1064" y2="483" />
<line x1="1107" y1="371" x2="1178" y2="483" />
<line x1="1221" y1="371" x2="1335" y2="371" />
<line x1="1221" y1="371" x2="1449" y2="371" />
<line x1="1221" y1="371" x2="1064" y2="483" />
<line x1="1221" y1="371" x2="1178" y2="483" />
<line x1="1221" y1="371" x2="1292" y2="483" />
<line x1="1335" y1="371" x2="1449" y2="371" />
<line x1="1335" y1="371" x2="1178" y2="483" />
<line x1="1335" y1="371" x2="1292" y2="483" />
<line x1="1335" y1="371" x2="1406" y2="483" />
<line x1="1449" y1="371" x2="1292" y2="483" />
<line x1="1449" y1="371" x2="1406" y2="483" />
<line x1="38" y1="483" x2="152" y2="483" />
<line x1="38" y1="483" x2="266" y2="483" />
<line x1="38" y1="483" x2="81" y2="595" />
<line x1="38" y1="483" x2="195" y2="595" />
<line x1="152" y1="483" x2="266" y2="483" />
<line x1="152" y1="483" x2="380" y2="483" />
<line x1="152" y1="483" x2="81" y2="595" />
<line x1="152" y1="483" x2="195" y2="595" />
<line x1="152" y1="483" x2="309" y2="595" />
<line x1="266" y1="483" x2="380" y2="483" />
<line x1="266" y1="483" x2="494" y2="483" />
<line x1="266" y1="483" x2="195" y2="595" />
<line x1="266" y1="483" x2="309" y2="595" />
<line x1="266" y1="483" x2="423" y2="595" />
<line x1="380" y1="483" x2="494" y2="483" />
<line x1="380" y1="483" x2="608" y2="483" />
<line x1="380" y1="483" x2="309" y2="595" />
<line x1="380" y1="483" x2="423" y2="595" />
<line x1="380" y1="483" x2="537" y2="595" />
<line x1="494" y1="483" x2="608" y2="483" />
<line x1="494" y1="483" x2="722" y2="483" />
<line x1="494" y1="483" x2="423" y2="595" />
<line x1="494" y1="483" x2="537" y2="595" />
<line x1="494" y1="483" x2="651" y2="595" />
<line x1="608" y1="483" x2="722" y2="483" />
<line x1="608" y1="483" x2="836" y2="483" />
<line x1="608" y1="483" x2="537" y2="595" />
<line x1="608" y1="483" x2="651" y2="595" />
<line x1="608" y1="483" x2="765" y2="595" />
<line x1="722" y1="483" x2="836" y2="483" />
<line x1="722" y1="483" x2="950" y2="483" />
<line x1="722" y1="483" x2="651" y2="595" />
<line x1="722" y1="483" x2="765" y2="595" />
<line x1="722" y1="483" x2="879" y2="595" />
<line x1="836" y1="483" x2="950" y2="483" />
<line x1="836" y1="483" x2="1064" y2="483" />
<line x1="836" y1="483" x2="765" y2="595" />
<line x1="836" y1="483" x2="879" y2="595" />
<line x1="836" y1="483" x2="993" y2="595" />
<line x1="950" y1="483" x2="1064" y2="483" />
<line x1="950" y1="483" x2="1178" y2="483" />
<line x1="950" y1="483" x2="879" y2="595" />
<line x1="950" y1="483" x2="993" y2="595" />
<line x1="950" y1="483" x2="1107" y2="595" />
<line x1="1064" y1="483" x2="1178" y2="483" />
<line x1="1064" y1="483" x2="1292" y2="483" />
<line x1="1064" y1="483" x2="993" y2="595" />
<line x1="1064" y1="483" x2="1107" y2="595" />
<line x1="1064" y1="483" x2="1221" y2="595" />
<line x1="1178" y1="483" x2="1292" y2="483" />
<line x1="1178" y1="483" x2="1406" y2="483" />
<line x1="1178" y1="483" x2="1107" y2="595" />
<line x1="1178" y1="483" x2="1221" y2="595" />
<line x1="1178" y1="483" x2="1335" y2="595" />
<line x1="1292" y1="483" x2="1406" y2="483" />
<line x1="1292" y1="483" x2="1221" y2="595" />
<line x1="1292" y1="483" x2="1335" y2="595" />
<line x1="1292" y1="483" x2="1449" y2="595" />
<line x1="1406" y1="483" x2="1335" y2="595" />
<line x1="1406" y1="483" x2="1449" y2="595" />
<line x1="81" y1="595" x2="195" y2="595" />
<line x1="81" y1="595" x2="309" y2="595" />
<line x1="81" y1="595" x2="38" y2="707" />
<line x1="81" y1="595" x2="152" y2="707" />
<line x1="195" y1="595" x2="309" y2="595" />
<line x1="195" y1="595" x2="423" y2="595" />
<line x1="195" y1="595" x2="38" y2="707" />
<line x1="195" y1="595" x2="152" y2="707" />
<line x1="195" y1="595" x2="266" y2="707" />
<line x1="309" y1="595" x2="423" y2="595" />
<line x1="309" y1="595" x2="537" y2="595" />
<line x1="309" y1="595" x2="152" y2="707" />
<line x1="309" y1="595" x2="266" y2="707" />
<line x1="309" y1="595" x2="380" y2="707" />
<line x1="423" y1="595" x2="537" y2="595" />
<line x1="423" y1="595" x2="651" y2="595" />
<line x1="423" y1="595" x2="266" y2="707" />
<line x1="423" y1="595" x2="380" y2="707" />
<line x1="423" y1="595" x2="494" y2="707" />
<line x1="537" y1="595" x2="651" y2="595" />
<line x1="537" y1="595" x2="765" y2="595" />
<line x1="537" y1="595" x2="380" y2="707" />
<line x1="537" y1="595" x2="494" y2="707" />
<line x1="537" y1="595" x2="608" y2="707" />
<line x1="651" y1="595" x2="765" y2="595" />
<line x1="651" y1="595" x2="879" y2="595" />
<line x1="651" y1="595" x2="494" y2="707" />
<line x1="651" y1="595" x2="608" y2="707" />
<line x1="651" y1="595" x2="722" y2="707" />
<line x1="765" y1="595" x2="879" y2="595" />
<line x1="765" y1="595" x2="993" y2="595" />
<line x1="765" y1="595" x2="608" y2="707" />
<line x1="765" y1="595" x2="722" y2="707" />
<line x1="765" y1="595" x2="836" y2="707" />
<line x1="879" y1="595" x2="993" y2="595" />
<line x1="879" y1="595" x2="1107" y2="595" />
<line x1="879" y1="595" x2="722" y2="707" />
<line x1="879" y1="595" x2="836" y2="707" />
<line x1="879" y1="595" x2="950" y2="707" />
<line x1="993" y1="595" x2="1107" y2="595" />
<line x1="993" y1="595" x2="1221" y2="595" />
<line x1="993" y1="595" x2="836" y2="707" />
<line x1="993" y1="595" x2="950" y2="707" />
<line x1="993" y1="595" x2="1064" y2="707" />
<line x1="1107" y1="595" x2="1221" y2="595" />
<line x1="1107" y1="595" x2="1335" y2="595" />
<line x1="1107" y1="595" x2="950" y2="707" />
<line x1="1107" y1="595" x2="1064" y2="707" />
<line x1="1107" y1="595" x2="1178" y2="707" />
<line x1="1221" y1="595" x2="1335" y2="595" />
<line x1="1221" y1="595" x2="1449" y2="595" />
<line x1="1221" y1="595" x2="1064" y2="707" />
<line x1="1221" y1="595" x2="1178" y2="707" />
<line x1="1221" y1="595" x2="1292" y2="707" />
<line x1="1335" y1="595" x2="1449" y2="595" />
<line x1="1335" y1="595" x2="1178" y2="707" />
<line x1="1335" y1="595" x2="1292" y2="707" />
<line x1="1335" y1="595" x2="1406" y2="707" />
<line x1="1449" y1="595" x2="1292" y2="707" />
<line x1="1449" y1="595" x2="1406" y2="707" />
<line x1="38" y1="707" x2="152" y2="707" />
<line x1="38" y1="707" x2="266" y2="707" />
<line x1="38" y1="707" x2="81" y2="819" />
<line x1="38" y1="707" x2="195" y2="819" />
<line x1="152" y1="707" x2="266" y2="707" />
<line x1="152" y1="707" x2="380" y2="707" />
<line x1="152" y1="707" x2="81" y2="819" />
<line x1="152" y1="707" x2="195" y2="819" />
<line x1="152" y1="707" x2="309" y2="819" />
<line x1="266" y1="707" x2="380" y2="707" />
<line x1="266" y1="707" x2="494" y2="707" />
<line x1="266" y1="707" x2="195" y2="819" />
<line x1="266" y1="707" x2="309" y2="819" />
<line x1="266" y1="707" x2="423" y2="819" />
<line x1="380" y1="707" x2="494" y2="707" />
<line x1="380" y1="707" x2="608" y2="707" />
<line x1="380" y1="707" x2="309" y2="819" />
<line x1="380" y1="707" x2="423" y2="819" />
<line x1="380" y1="707" x2="537" y2="819" />
<line x1="494" y1="707" x2="608" y2="707" />
<line x1="494" y1="707" x2="722" y2="707" />
<line x1="494" y1="707" x2="423" y2="819" />
<line x1="494" y1="707" x2="537" y2="819" />
<line x1="494" y1="707" x2="651" y2="819" />
<line x1="608" y1="707" x2="722" y2="707" />
<line x1="608" y1="707" x2="836" y2="707" />
<line x1="608" y1="707" x2="537" y2="819" />
<line x1="608" y1="707" x2="651" y2="819" />
<line x1="608" y1="707" x2="765" y2="819" />
<line x1="722" y1="707" x2="836" y2="707" />
<line x1="722" y1="707" x2="950" y2="707" />
<line x1="722" y1="707" x2="651" y2="819" />
<line x1="722" y1="707" x2="765" y2="819" />
<line x1="722" y1="707" x2="879" y2="819" />
<line x1="836" y1="707" x2="950" y2="707" />
<line x1="836" y1="707" x2="1064" y2="707" />
<line x1="836" y1="707" x2="765" y2="819" />
<line x1="836" y1="707" x2="879" y2="819" />
<line x1="836" y1="707" x2="993" y2="819" />
<line x1="950" y1="707" x2="1064" y2="707" />
<line x1="950" y1="707" x2="1178" y2="707" />
<line x1="950" y1="707" x2="879" y2="819" />
<line x1="950" y1="707" x2="993" y2="819" />
<line x1="950" y1="707" x2="1107" y2="819" />
<line x1="1064" y1="707" x2="1178" y2="707" />
<line x1="1064" y1="707" x2="1292" y2="707" />
<line x1="1064" y1="707" x2="993" y2="819" />
<line x1="1064" y1="707" x2="1107" y2="819" />
<line x1="1064" y1="707" x2="1221" y2="819" />
<line x1="1178" y1="707" x2="1292" y2="707" />
<line x1="1178" y1="707" x2="1406" y2="707" />
<line x1="1178" y1="707" x2="1107" y2="819" />
<line x1="1178" y1="707" x2="1221" y2="819" />
<line x1="1178" y1="707" x2="1335" y2="819" />
<line x1="1292" y1="707" x2="1406" y2="707" />
<line x1="1292" y1="707" x2="1221" y2="819" />
<line x1="1292" y1="707" x2="1335" y2="819" />
<line x1="1292" y1="707" x2="1449" y2="819" />
<line x1="1406" y1="707" x2="1335" y2="819" />
<line x1="1406" y1="707" x2="1449" y2="819" />
<line x1="81" y1="819" x2="195" y2="819" />
<line x1="81" y1="819" x2="309" y2="819" />
<line x1="195" y1="819" x2="309" y2="819" />
<line x1="195" y1="819" x2="423" y2="819" />
<line x1="309" y1="819" x2="423" y2="819" />
<line x1="309" y1="819" x2="537" y2="819" />
<line x1="423" y1="819" x2="537" y2="819" />
<line x1="423" y1="819" x2="651" y2="819" />
<line x1="537" y1="819" x2="651" y2="819" />
<line x1="537" y1="819" x2="765" y2="819" />
<line x1="651" y1="819" x2="765" y2="819" />
<line x1="651" y1="819" x2="879" y2="819" />
<line x1="765" y1="819" x2="879" y2="819" />
<line x1="765" y1="819" x2="993" y2="819" />
<line x1="879" y1="819" x2="993" y2="819" />
<line x1="879" y1="819" x2="1107" y2="819" />
<line x1="993" y1="819" x2="1107" y2="819" />
<line x1="993" y1="819" x2="1221" y2="819" />
<line x1="1107" y1="819" x2="1221" y2="819" />
<line x1="1107" y1="819" x2="1335" y2="819" />
<line x1="1221" y1="819" x2="1335" y2="819" />
<line x1="1221" y1="819" x2="1449" y2="819" />
<line x1="1335" y1="819" x2="1449" y2="819" />
        </g>
        <g filter="url(#trusttrailNodeGlow)" fill="url(#trusttrailNodeGradient)">
          <circle cx="38" cy="35" r="4.4" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="152" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="266" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="380" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="494" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="608" cy="35" r="4.4" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="722" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="836" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="950" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="1064" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="1178" cy="35" r="4.4" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="1292" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="1406" cy="35" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="81" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="195" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="309" cy="147" r="4.4" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="423" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="537" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="651" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="765" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="879" cy="147" r="4.4" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="993" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="1107" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="1221" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="1335" cy="147" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="1449" cy="147" r="4.4" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="38" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="152" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="266" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="380" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="494" cy="259" r="4.4" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="608" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="722" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="836" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="950" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="1064" cy="259" r="4.4" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="1178" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="1292" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="1406" cy="259" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="81" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="195" cy="371" r="4.4" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="309" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="423" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="537" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="651" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="765" cy="371" r="4.4" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="879" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="993" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="1107" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="1221" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="1335" cy="371" r="4.4" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="1449" cy="371" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="38" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="152" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="266" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="380" cy="483" r="4.4" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="494" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="608" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="722" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="836" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="950" cy="483" r="4.4" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="1064" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="1178" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="1292" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="1406" cy="483" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="81" cy="595" r="4.4" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="195" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="309" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="423" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="537" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="651" cy="595" r="4.4" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="765" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="879" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="993" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="1107" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="1221" cy="595" r="4.4" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="1335" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="1449" cy="595" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="38" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="152" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="266" cy="707" r="4.4" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="380" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="494" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="608" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="722" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="836" cy="707" r="4.4" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="950" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="1064" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="1178" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="1292" cy="707" r="3.0" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="1406" cy="707" r="4.4" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="81" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="195" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
<circle cx="309" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.95s" }} />
<circle cx="423" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "1.1400000000000001s" }} />
<circle cx="537" cy="819" r="4.4" className="neural-node" style={{ animationDelay: "1.33s" }} />
<circle cx="651" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "1.52s" }} />
<circle cx="765" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "1.71s" }} />
<circle cx="879" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "1.9s" }} />
<circle cx="993" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.0s" }} />
<circle cx="1107" cy="819" r="4.4" className="neural-node" style={{ animationDelay: "0.19s" }} />
<circle cx="1221" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.38s" }} />
<circle cx="1335" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.5700000000000001s" }} />
<circle cx="1449" cy="819" r="3.0" className="neural-node" style={{ animationDelay: "0.76s" }} />
        </g>
        <g className="neural-data-pulses">
          <circle r="3.5">
            <animateMotion dur="8s" repeatCount="indefinite" path="M38 35 L152 35 L309 147 L423 259 L580 371 L694 483 L851 595" />
          </circle>
          <circle r="3">
            <animateMotion dur="11s" repeatCount="indefinite" path="M1400 819 L1286 707 L1172 595 L1058 483 L944 371 L830 259" />
          </circle>
          <circle r="3">
            <animateMotion dur="9s" repeatCount="indefinite" path="M266 819 L380 707 L494 595 L608 483 L722 371 L836 259" />
          </circle>
        </g>
      </svg>

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-600/10 blur-[110px]" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#0c192a]/90 shadow-2xl shadow-black/40 md:grid-cols-2">

        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#10243b] to-[#091321] p-10 md:flex">
          <div className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          <div className="relative z-10 flex items-center gap-3">
            <div className="rounded-xl bg-cyan-400/10 p-2.5 text-cyan-300">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">TrustTrail</h1>
              <p className="text-xs tracking-[0.2em] text-cyan-300/70">
                DIGITAL TRUST INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative flex h-64 w-64 items-center justify-center">
              <div className="absolute h-56 w-56 rounded-full border border-cyan-400/10" />
              <div className="absolute h-44 w-44 rounded-full border border-cyan-400/20" />
              <div className={`pulse-ring absolute h-32 w-32 rounded-full border border-cyan-300/40 ${verifying ? "pulse-verifying" : ""}`} />

              <div className={`orbit-ring absolute h-56 w-56 ${verifying ? "orbit-verifying" : ""}`}>
                <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px_#67e8f9]" />
                <span className="absolute bottom-8 right-3 h-2.5 w-2.5 rounded-full bg-blue-400 shadow-[0_0_14px_#60a5fa]" />
                <span className="absolute bottom-8 left-3 h-2 w-2 rounded-full bg-cyan-200" />
              </div>

              <div className={`shield-float relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border border-cyan-300/30 bg-cyan-400/10 text-cyan-300 shadow-[0_0_55px_rgba(34,211,238,.15)] ${verifying ? "shield-verifying" : ""} ${verified ? "unlock-animation" : ""}`}>
                {verifying && <span className="shield-scan-beam" />}
                {verified ? (
                  <CheckCircle2 size={62} strokeWidth={1.5} className="relative z-10" />
                ) : (
                  <Shield size={62} strokeWidth={1.5} className="relative z-10" />
                )}
              </div>
            </div>

            <h2 className="mt-8 text-3xl font-semibold leading-tight">
              Your digital world,
              <br />
              <span className="text-cyan-300">protected by intelligence.</span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              Detect suspicious messages, investigate digital threats,
              and make safer decisions with explainable security insights.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {verifying ? "Scanning identity..." : verified ? "Identity verified" : "Security system active"}
            </span>
            <span>Trust. Verify. Protect.</span>
          </div>
        </section>

        <section className="flex min-h-[620px] flex-col justify-center p-7 sm:p-10">
          <div className="mb-10 flex items-center gap-3 md:hidden">
            <div className="rounded-xl bg-cyan-400/10 p-2.5 text-cyan-300">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h1 className="text-xl font-bold">TrustTrail</h1>
              <p className="text-xs tracking-widest text-cyan-300/70">
                DIGITAL TRUST INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-5 flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-cyan-300">
              <ScanLine size={16} />
              SECURE AUTHENTICATION
            </div>

            <h2 className="text-3xl font-bold tracking-tight">
              {verified
                ? "Identity verified"
                : step === "otp"
                  ? "Verify your email"
                  : mode === "login"
                    ? "Welcome back"
                    : "Create your account"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {verified
                ? "Your verification was successful. Preparing your secure workspace..."
                : step === "otp"
                  ? "Enter the six-digit verification code sent to your email address."
                  : mode === "login"
                    ? "Sign in to continue to your secure investigation workspace."
                    : "Register with your email to begin your TrustTrail journey."}
            </p>
          </div>

          {!verified && (
            <div className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => changeMode("login")}
                className={`rounded-lg py-3 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-cyan-400 text-[#07111f]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => changeMode("register")}
                className={`rounded-lg py-3 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-cyan-400 text-[#07111f]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Register
              </button>
            </div>
          )}

          {!verified && step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              {mode === "register" && (
                <>
                  <label className="block text-sm font-medium text-slate-300">
                    Full name
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#081321] px-4 transition focus-within:border-cyan-400/60">
                    <UserRound size={19} className="shrink-0 text-slate-500" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                      className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                    />
                  </div>
                </>
              )}
              <label className="block text-sm font-medium text-slate-300">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#081321] px-4 transition focus-within:border-cyan-400/60">
                <Mail size={19} className="shrink-0 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-[#07111f] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending verification code..." : "Continue securely"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>
          )}

          {!verified && step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="rounded-xl border border-white/10 bg-[#081321] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Verification sent to</p>
                    <p className="mt-1 truncate text-sm font-medium text-slate-200">
                      {email}
                    </p>
                  </div>

                  <Mail className="shrink-0 text-cyan-300" size={21} />
                </div>
              </div>

              <label className="block text-sm font-medium text-slate-300">
                Enter 6-digit OTP
              </label>

              <div
                className="flex w-full items-center justify-between gap-2 sm:gap-3"
                role="group"
                aria-label="Six-digit verification code"
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpInputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`OTP digit ${index + 1}`}
                    maxLength={1}
                    value={otp[index] || ""}
                    onChange={(event) => {
                      const digit = event.target.value.replace(/\\D/g, "").slice(-1);
                      const digits = otp.split("");
                      digits[index] = digit;
                      const nextOtp = digits.join("").slice(0, 6);
                      setOtp(nextOtp);

                      if (digit && index < 5) {
                        otpInputRefs.current[index + 1]?.focus();
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Backspace") {
                        if (otp[index]) {
                          const digits = otp.split("");
                          digits[index] = "";
                          setOtp(digits.join(""));
                        } else if (index > 0) {
                          otpInputRefs.current[index - 1]?.focus();
                          const digits = otp.split("");
                          digits[index - 1] = "";
                          setOtp(digits.join(""));
                        }
                      } else if (event.key === "ArrowLeft" && index > 0) {
                        otpInputRefs.current[index - 1]?.focus();
                      } else if (event.key === "ArrowRight" && index < 5) {
                        otpInputRefs.current[index + 1]?.focus();
                      }
                    }}
                    onPaste={(event) => {
                      const pasted = event.clipboardData
                        .getData("text")
                        .replace(/\\D/g, "")
                        .slice(0, 6);

                      if (pasted) {
                        event.preventDefault();
                        setOtp(pasted);
                        otpInputRefs.current[Math.min(pasted.length, 5)]?.focus();
                      }
                    }}
                    required
                    className="h-14 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#081321] text-center text-2xl font-bold text-cyan-300 outline-none transition placeholder:text-slate-700 focus:border-cyan-400 focus:bg-cyan-400/[0.06] focus:ring-2 focus:ring-cyan-400/10 sm:h-16 sm:text-3xl"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-[#07111f] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
                {!loading && <LockKeyhole size={18} />}
              </button>

              <div className="flex items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setError("");
                    setSuccess("");
                  }}
                  className="flex items-center gap-2 text-slate-400 transition hover:text-white"
                >
                  <ArrowLeft size={15} />
                  Change email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={countdown > 0 || loading}
                  className="flex items-center gap-2 font-medium text-cyan-300 transition hover:text-cyan-200 disabled:cursor-not-allowed disabled:text-slate-600"
                >
                  <RefreshCw size={14} />
                  {countdown > 0
                    ? `Resend in ${countdown}s`
                    : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && !error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <p>{success}</p>
            </div>
          )}

          <div className="mt-10 border-t border-white/10 pt-6">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <LockKeyhole size={14} />
              Protected with secure email verification
            </div>
            <p className="mt-3 text-center text-xs text-slate-600">
              TrustTrail · Digital Trust Intelligence Platform
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
