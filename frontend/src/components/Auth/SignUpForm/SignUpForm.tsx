import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Book,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  MapPin,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Shield,
  Cpu,
  ChevronDown,
  Search,
  X,
} from "lucide-react";

import type {
  SignupFormProps,
  FormData,
  Message,
  Course,
} from "./types/sign-up";
import "./SignUpForm.css";
import { useAuth } from "../../../context/AuthContext";
import { useUserStore } from "../../../../store/useUserStore";
import LOGO_Alt from "../../../assets/logoCCDI.png";

// ── Bicol Region complete municipality/city data ──────────────────────────────
const BICOL_DATA: Record<string, string[]> = {
  Sorsogon: [
    "Barcelona",
    "Bulan",
    "Bulusan",
    "Casiguran",
    "Castilla",
    "Donsol",
    "Gubat",
    "Irosin",
    "Juban",
    "Magallanes",
    "Matnog",
    "Pilar",
    "Prieto Diaz",
    "Sta. Magdalena",
    "Sorsogon City",
  ],
  Albay: [
    "Bacacay",
    "Camalig",
    "Daraga",
    "Guinobatan",
    "Jovellar",
    "Legazpi City",
    "Libon",
    "Ligao City",
    "Malilipot",
    "Malinao",
    "Manito",
    "Oas",
    "Pio Duran",
    "Polangui",
    "Rapu-Rapu",
    "Santo Domingo",
    "Tabaco City",
    "Tiwi",
  ],
  "Camarines Norte": [
    "Basud",
    "Capalonga",
    "Daet",
    "Jose Panganiban",
    "Labo",
    "Mercedes",
    "Paracale",
    "San Lorenzo Ruiz",
    "San Vicente",
    "Santa Elena",
    "Talisay",
    "Vinzons",
  ],
  "Camarines Sur": [
    "Baao",
    "Balatan",
    "Bato",
    "Bombon",
    "Buhi",
    "Bula",
    "Cabusao",
    "Calabanga",
    "Camaligan",
    "Canaman",
    "Caramoan",
    "Del Gallego",
    "Gainza",
    "Garchitorena",
    "Goa",
    "Iriga City",
    "Lagonoy",
    "Libmanan",
    "Lupi",
    "Magarao",
    "Milaor",
    "Minalabac",
    "Nabua",
    "Naga City",
    "Ocampo",
    "Pamplona",
    "Pasacao",
    "Pili",
    "Presentacion",
    "Ragay",
    "Sagñay",
    "San Fernando",
    "San Jose",
    "Sipocot",
    "Siruma",
    "Tigaon",
    "Tinambac",
  ],
  Catanduanes: [
    "Bagamanoc",
    "Baras",
    "Bato",
    "Caramoran",
    "Gigmoto",
    "Pandan",
    "Panganiban",
    "San Andres",
    "San Miguel",
    "Viga",
    "Virac",
  ],
  Masbate: [
    "Aroroy",
    "Baleno",
    "Balud",
    "Batuan",
    "Cataingan",
    "Cawayan",
    "Claveria",
    "Dimasalang",
    "Esperanza",
    "Mandaon",
    "Masbate City",
    "Milagros",
    "Mobo",
    "Monreal",
    "Palanas",
    "Pio V. Corpuz",
    "Placer",
    "San Fernando",
    "San Jacinto",
    "San Pascual",
    "Uson",
  ],
};

const PROVINCES = Object.keys(BICOL_DATA);

const ALL_BICOL_LOCATIONS = PROVINCES.flatMap((province) =>
  (BICOL_DATA[province] ?? []).map((municipality) => ({
    municipality,
    province,
  })),
);

interface RichCourse extends Course {
  code: string;
  shortTitle: string;
  duration?: "4-Year" | "2-Year";
  tagline: string;
}

const COURSES: RichCourse[] = [
  {
    value: "Undecided",
    label: "I'm not sure yet",
    code: "Undecided",
    shortTitle: "I'm not sure yet",
    tagline:
      "Explore all CCDI programs during your assessment without pre-selecting one",
  },
  {
    value: "BSCS",
    label: "Computer Science (BSCS)",
    code: "BSCS",
    shortTitle: "Computer Science",
    duration: "4-Year",
    tagline:
      "Algorithms, software engineering & AI · Software Dev, Data Scientist",
  },
  {
    value: "BSIT",
    label: "Information Technology (BSIT)",
    code: "BSIT",
    shortTitle: "Information Technology",
    duration: "4-Year",
    tagline:
      "Web, cloud, networking & IT infrastructure · IT Specialist, Web Dev",
  },
  {
    value: "BSIS",
    label: "Information Systems (BSIS)",
    code: "BSIS",
    shortTitle: "Information Systems",
    duration: "4-Year",
    tagline:
      "Business processes, databases & ERP · Business Analyst, IT Project Manager",
  },
  {
    value: "BSET Electronics Technology",
    label: "Electronics Technology (BSET)",
    code: "BSET-EL",
    shortTitle: "Electronics Technology",
    duration: "4-Year",
    tagline:
      "Circuits, embedded systems, IoT & hardware · Electronics Engineer, Embedded Dev",
  },
  {
    value: "BSET Electrical Technology",
    label: "Electrical Technology (BSET)",
    code: "BSET-E",
    shortTitle: "Electrical Technology",
    duration: "4-Year",
    tagline:
      "Power systems, automation & controls · Electrical Engineer, Power Systems",
  },
  {
    value: "ACT - Multimedia & Animation",
    label: "Multimedia & Animation (ACT)",
    code: "ACT-MM",
    shortTitle: "Multimedia & Animation",
    duration: "2-Year",
    tagline:
      "2D/3D animation, graphic design & video · Multimedia Artist, UI/UX Designer",
  },
  {
    value: "ACT - Programming",
    label: "Programming (ACT)",
    code: "ACT-Prog",
    shortTitle: "Programming",
    duration: "2-Year",
    tagline:
      "Project-based coding & web apps · Junior Software Dev, QA Tester",
  },
  {
    value: "ACT - Networking",
    label: "Networking (ACT)",
    code: "ACT-Net",
    shortTitle: "Networking",
    duration: "2-Year",
    tagline:
      "Network setup, cybersecurity & sysadmin · Network Tech, System Admin",
  },
];

const ONBOARDING_STAGES = [
  {
    stage: 1,
    title: "Create Basic Account",
    desc: "Name & secure credentials",
  },
  {
    stage: 2,
    title: "Academic Background & Interests",
    desc: "Course, province, municipality & school",
  },
  {
    stage: 3,
    title: "Email Verification & Assessment",
    desc: "Verify 6-digit code & begin",
  },
] as const;

type LegalModalType = "terms" | "privacy";

const LEGAL_MODALS: Record<
  LegalModalType,
  {
    title: string;
    lastUpdated: string;
    sections: { heading: string; body: string }[];
  }
> = {
  terms: {
    title: "Terms and Conditions",
    lastUpdated: "January 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By signing up, you agree to these Terms and our Privacy Policy.",
      },
      {
        heading: "2. Eligibility",
        body: "Limited to students and prospective students of CCDI Sorsogon.",
      },
      {
        heading: "3. Account Responsibility",
        body: "You are responsible for your account security.",
      },
      {
        heading: "4. Service Use",
        body: "Our career assessments are guidance tools — not binding advice.",
      },
      {
        heading: "5. Limitation of Liability",
        body: "We are not liable for indirect damages.",
      },
      {
        heading: "6. Governing Law",
        body: "Governed by the laws of the Republic of the Philippines.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "January 2026",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "Full name, email, password (hashed), and preferred course.",
      },
      {
        heading: "2. How We Use Your Data",
        body: "To create your account, verify email, and personalize guidance.",
      },
      {
        heading: "3. Data Sharing",
        body: "We do not sell your data.",
      },
      {
        heading: "4. Your Rights (RA 10173)",
        body: "You may access, correct, or delete your data.",
      },
      {
        heading: "5. Security",
        body: "Passwords are securely hashed. All data transmitted via HTTPS.",
      },
    ],
  },
};

const getPasswordStrength = (password: string) => {
  if (!password) {
    return {
      score: 0,
      label: "Min. 6 characters",
      textClass: "text-gray-400",
      barClass: "bg-gray-200",
    };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) {
    score += 1;
  } else if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) {
    if (password.length >= 10) score += 1;
  }

  const normalizedScore = Math.min(4, Math.max(1, score));

  switch (normalizedScore) {
    case 1:
      return {
        score: 1,
        label: "Weak",
        textClass: "text-red-600",
        barClass: "bg-red-500",
      };
    case 2:
      return {
        score: 2,
        label: "Fair",
        textClass: "text-amber-600",
        barClass: "bg-amber-500",
      };
    case 3:
      return {
        score: 3,
        label: "Good",
        textClass: "text-[#1C6CB3]",
        barClass: "bg-[#1C6CB3]",
      };
    default:
      return {
        score: 4,
        label: "Strong",
        textClass: "text-emerald-600",
        barClass: "bg-emerald-500",
      };
  }
};
// ─────────────────────────────────────────────────────────────────────────────

const SignupForm: React.FC<SignupFormProps> = ({ onSwitchToLogin }) => {
  const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
  const navigate = useNavigate();
  const { login } = useAuth();
  const { setCurrentUser } = useUserStore();

  const [step, setStep] = useState<"signup" | "verify">("signup");
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [checkingStep1, setCheckingStep1] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    preferredCourse: "Undecided",
    agreeToTerms: false,
    address: "",
    school: "",
  });
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [verificationCode, setVerificationCode] = useState<string>("");
  const [message, setMessage] = useState<Message>({ type: "", text: "" });
  const [activeModal, setActiveModal] = useState<LegalModalType | null>(null);
  const [emailError, setEmailError] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");
  const [isResumingVerification, setIsResumingVerification] =
    useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string>("");
  const [passwordLengthError, setPasswordLengthError] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isFocused, setIsFocused] = useState<Record<string, boolean>>({});

  // Step 2 interactive Course & Location state
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string>("");
  const [muniQuery, setMuniQuery] = useState<string>("");
  const [isLocationOpen, setIsLocationOpen] = useState<boolean>(false);
  const [openLocationUpward, setOpenLocationUpward] = useState<boolean>(false);
  const [locationQuery, setLocationQuery] = useState<string>("");

  // Refs for focus, location panel, timers & duplicate-check tracking
  const locationRef = useRef<HTMLDivElement>(null);
  const locationTriggerRef = useRef<HTMLButtonElement>(null);
  const locationSearchRef = useRef<HTMLInputElement>(null);
  const ignoreKeyboardToggleUntilRef = useRef<number>(0);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const verifyHeadingRef = useRef<HTMLHeadingElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const lastModalTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasModalOpenRef = useRef<boolean>(false);
  const latestNameRef = useRef<string>("");
  const latestEmailRef = useRef<string>("");
  const lastCheckedNameRef = useRef<string>("");
  const lastCheckedEmailRef = useRef<string>("");
  const hasMountedRef = useRef<boolean>(false);
  const redirectTimerRef = useRef<number | null>(null);

  // ── All hooks before any early return ────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        locationRef.current &&
        !locationRef.current.contains(e.target as Node)
      ) {
        setIsLocationOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (step === "verify") {
      verifyHeadingRef.current?.focus();
    } else {
      stepHeadingRef.current?.focus();
    }
  }, [formStep, step]);

  useEffect(() => {
    if (activeModal) {
      wasModalOpenRef.current = true;
      modalRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setActiveModal(null);
        }
      };
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }

    if (wasModalOpenRef.current) {
      wasModalOpenRef.current = false;
      lastModalTriggerRef.current?.focus();
    }
  }, [activeModal]);

  const updateLocationPanelDirection = useCallback(() => {
    const rect = locationTriggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    setOpenLocationUpward(spaceBelow < 360 && rect.top > spaceBelow);
  }, []);

  useEffect(() => {
    if (!isLocationOpen) return;
    updateLocationPanelDirection();
    window.addEventListener("resize", updateLocationPanelDirection, {
      passive: true,
    });
    window.addEventListener("scroll", updateLocationPanelDirection, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener("resize", updateLocationPanelDirection);
      window.removeEventListener("scroll", updateLocationPanelDirection, {
        capture: true,
      });
    };
  }, [isLocationOpen, updateLocationPanelDirection]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const trimmedLocationQuery = locationQuery.trim();
  const locationMatches = trimmedLocationQuery
    ? ALL_BICOL_LOCATIONS.filter(
        (item) =>
          item.municipality
            .toLowerCase()
            .includes(trimmedLocationQuery.toLowerCase()) ||
          item.province
            .toLowerCase()
            .includes(trimmedLocationQuery.toLowerCase()),
      )
    : [];

  const hasExactLocationMatch =
    locationMatches.some(
      (item) =>
        item.municipality.toLowerCase() === trimmedLocationQuery.toLowerCase(),
    ) ||
    PROVINCES.some(
      (province) =>
        province.toLowerCase() === trimmedLocationQuery.toLowerCase(),
    );

  const provinceMunis: string[] = selectedProvince
    ? (BICOL_DATA[selectedProvince] ?? [])
    : [];

  const featuredCourse = COURSES[0];
  const programCourses = COURSES.slice(1);
  const previewCourse =
    COURSES.find(
      (c) => c.value === (hoveredCourse ?? formData.preferredCourse),
    ) ?? featuredCourse;

  const passwordStrength = getPasswordStrength(formData.password);
  // ─────────────────────────────────────────────────────────────────────────

  const checkEmailAvailability = async (email: string): Promise<boolean> => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setEmailError("");
      lastCheckedEmailRef.current = "";
      return true;
    }
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/check-email`, {
        email: trimmed,
      });
      if (latestEmailRef.current.trim() !== trimmed) {
        return true;
      }
      lastCheckedEmailRef.current = trimmed;
      if (response.data.exists) {
        setEmailError(
          "This email is already registered. Please use a different email or sign in.",
        );
        return false;
      }
      setEmailError("");
      return true;
    } catch (error: unknown) {
      console.error("Email check failed:", error);
      return true;
    }
  };

  const checkNameAvailability = async (fullName: string): Promise<boolean> => {
    const trimmed = fullName.trim();
    if (!trimmed || trimmed.length < 2) {
      setNameError("");
      lastCheckedNameRef.current = "";
      return true;
    }
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/check-name`, {
        fullName: trimmed,
      });
      if (latestNameRef.current.trim() !== trimmed) {
        return true;
      }
      lastCheckedNameRef.current = trimmed;
      if (response.data.exists) {
        setNameError(
          "This name is already registered. Please use your full legal name or a variation.",
        );
        return false;
      }
      setNameError("");
      return true;
    } catch (error: unknown) {
      console.error("Name check failed:", error);
      return true;
    }
  };

  const validatePasswordMatch = (password: string, confirm: string) => {
    if (password && confirm && password !== confirm) {
      setPasswordError("Passwords do not match");
    } else {
      setPasswordError("");
    }
  };

  const handleFocus = (field: string) => {
    setIsFocused((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: string) => {
    setIsFocused((prev) => ({ ...prev, [field]: false }));
  };

  const handleOpenModal = (
    type: LegalModalType,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    lastModalTriggerRef.current = e.currentTarget;
    setActiveModal(type);
  };

  const handleCloseModal = () => {
    setActiveModal(null);
  };

  const handleBackToStep1 = () => {
    setMessage({ type: "", text: "" });
    setIsLocationOpen(false);
    setHoveredCourse(null);
    setFormStep(1);
  };

  const handleToggleLocationPanel = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (
      e.detail === 0 &&
      performance.now() < ignoreKeyboardToggleUntilRef.current
    ) {
      ignoreKeyboardToggleUntilRef.current = 0;
      return;
    }
    setIsLocationOpen((prev) => {
      const next = !prev;
      if (next) {
        updateLocationPanelDirection();
        requestAnimationFrame(() => locationSearchRef.current?.focus());
      }
      return next;
    });
  };

  const handlePickLocation = (
    municipality: string,
    province: string,
    fromEnter = false,
  ) => {
    if (fromEnter) {
      ignoreKeyboardToggleUntilRef.current = performance.now() + 250;
    }
    setSelectedProvince(province);
    setMuniQuery(municipality);
    setFormData((prev) => ({
      ...prev,
      address: `${municipality}, ${province}`,
    }));
    setLocationQuery("");
    setIsLocationOpen(false);
    requestAnimationFrame(() => locationTriggerRef.current?.focus());
  };

  const handlePickCustomLocation = (customText: string) => {
    const clean = customText.trim();
    if (!clean) return;
    setMuniQuery(clean);
    setFormData((prev) => ({
      ...prev,
      address: selectedProvince ? `${clean}, ${selectedProvince}` : clean,
    }));
    setLocationQuery("");
    setIsLocationOpen(false);
    requestAnimationFrame(() => locationTriggerRef.current?.focus());
  };

  const handleClearLocation = () => {
    setSelectedProvince("");
    setMuniQuery("");
    setLocationQuery("");
    setFormData((prev) => ({ ...prev, address: "" }));
    setIsLocationOpen(false);
    locationTriggerRef.current?.focus();
  };

  const handleContinueToStep2 = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();

    if (trimmedName.length < 2) {
      const msg = "Please enter your full name (at least 2 characters).";
      setNameError(msg);
      setMessage({ type: "error", text: msg });
      fullNameRef.current?.focus();
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      const msg = "Please enter a valid email address.";
      setEmailError(msg);
      setMessage({ type: "error", text: msg });
      emailRef.current?.focus();
      return;
    }

    if (formData.password.length < 6) {
      const msg = "Password must be at least 6 characters long.";
      setPasswordLengthError(msg);
      setMessage({ type: "error", text: msg });
      passwordRef.current?.focus();
      return;
    }

    if (formData.password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      setMessage({ type: "error", text: "Passwords do not match." });
      confirmPasswordRef.current?.focus();
      return;
    }

    if (!formData.agreeToTerms) {
      setMessage({
        type: "error",
        text: "Please agree to the Terms and Conditions and Privacy Policy.",
      });
      termsRef.current?.focus();
      return;
    }

    setCheckingStep1(true);
    try {
      const nameAvailable =
        lastCheckedNameRef.current === trimmedName
          ? !nameError
          : await checkNameAvailability(trimmedName);

      if (!nameAvailable) {
        setMessage({
          type: "error",
          text: "Please fix the name error before proceeding.",
        });
        fullNameRef.current?.focus();
        return;
      }

      const emailAvailable =
        lastCheckedEmailRef.current === trimmedEmail
          ? !emailError
          : await checkEmailAvailability(trimmedEmail);

      if (!emailAvailable) {
        setMessage({
          type: "error",
          text: "Please fix the email error before proceeding.",
        });
        emailRef.current?.focus();
        return;
      }

      setFormData((prev) => ({
        ...prev,
        fullName: trimmedName,
        email: trimmedEmail,
      }));
      setFormStep(2);
    } finally {
      setCheckingStep1(false);
    }
  };

  const handleSignup = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (locationRef.current?.contains(document.activeElement)) {
      return;
    }
    setLoading(true);
    setMessage({ type: "", text: "" });

    const trimmedPayload: FormData = {
      ...formData,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      school: formData.school.trim(),
    };

    if (trimmedPayload.password !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      setFormStep(1);
      setLoading(false);
      return;
    }
    if (emailError) {
      setMessage({
        type: "error",
        text: "Please fix the email error before proceeding.",
      });
      setFormStep(1);
      setLoading(false);
      return;
    }
    if (nameError) {
      setMessage({
        type: "error",
        text: "Please fix the name error before proceeding.",
      });
      setFormStep(1);
      setLoading(false);
      return;
    }
    if (!trimmedPayload.agreeToTerms) {
      setMessage({
        type: "error",
        text: "Please agree to the Terms and Conditions and Privacy Policy.",
      });
      setFormStep(1);
      setLoading(false);
      return;
    }

    setFormData(trimmedPayload);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/auth/signup`,
        trimmedPayload,
      );
      setIsResumingVerification(!!response.data.pendingVerification);
      setMessage({ type: "success", text: response.data.message });
      setStep("verify");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || "Signup failed";
        if (
          errorMessage.toLowerCase().includes("email") &&
          errorMessage.toLowerCase().includes("already")
        ) {
          setEmailError(errorMessage);
          setFormStep(1);
        } else if (
          errorMessage.toLowerCase().includes("name") &&
          errorMessage.toLowerCase().includes("already")
        ) {
          setNameError(errorMessage);
          setFormStep(1);
        }
        setMessage({ type: "error", text: errorMessage });
      } else {
        setMessage({ type: "error", text: "An unexpected error occurred." });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    const trimmedEmail = formData.email.trim();
    const trimmedFullName = formData.fullName.trim();
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/verify-email`, {
        email: trimmedEmail,
        code: verificationCode,
      });
      setMessage({ type: "success", text: response.data.message });
      try {
        const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
          fullName: trimmedFullName,
          email: trimmedEmail,
          password: formData.password,
        });
        const userData = loginResponse.data.user;
        const token = loginResponse.data.token;
        if (token) localStorage.setItem("token", token);
        login(userData, token);
        setCurrentUser({
          _id: userData._id || userData.id,
          name: userData.fullName || userData.name,
          email: userData.email,
          preferredCourse: userData.preferredCourse,
        });
        if (redirectTimerRef.current !== null) {
          window.clearTimeout(redirectTimerRef.current);
        }
        redirectTimerRef.current = window.setTimeout(
          () => navigate("/welcome"),
          1500,
        );
      } catch (loginError) {
        console.error("❌ Auto-login failed:", loginError);
        setLoading(false);
        if (redirectTimerRef.current !== null) {
          window.clearTimeout(redirectTimerRef.current);
        }
        redirectTimerRef.current = window.setTimeout(
          () => onSwitchToLogin(),
          2000,
        );
      }
    } catch (error: unknown) {
      setLoading(false);
      if (axios.isAxiosError(error)) {
        setMessage({
          type: "error",
          text: error.response?.data?.message || "Verification failed",
        });
      } else {
        setMessage({ type: "error", text: "Verification failed" });
      }
    }
  };

  const handleResendCode = async (): Promise<void> => {
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/resend-code`, {
        email: formData.email.trim(),
      });
      setMessage({ type: "success", text: response.data.message });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setMessage({
          type: "error",
          text: error.response?.data?.message || "Failed to resend code",
        });
      } else {
        setMessage({ type: "error", text: "Failed to resend code" });
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStatusBanner = () => (
    <div role="status" aria-live="polite">
      {message.text && (
        <div
          className={`mb-4 p-3 rounded-lg flex items-center gap-2 text-sm border-[1px] border-solid ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle
              size={16}
              className="flex-shrink-0"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              size={16}
              className="flex-shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}
    </div>
  );

  // ── Verification Step ─────────────────────────────────────────────
  if (step === "verify") {
    return (
      <div className="signup-scope min-h-screen bg-white relative overflow-x-hidden">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#EC2326]/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-40 -left-40 w-80 h-80 bg-[#2B3176]/5 rounded-full blur-3xl"></div>
        </div>
        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border-[1px] border-solid border-gray-100">
            <div className="bg-gradient-to-r from-[#2B3176] to-[#1C6CB3] p-8 text-center">
              <div className="flex justify-center mb-4">
                <img src={LOGO_Alt} alt="CCDI Logo" className="h-16 w-auto" />
              </div>
              <h2
                id="verify-heading"
                ref={verifyHeadingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white mb-2 focus:outline-none"
              >
                Verify Your Email
              </h2>
              <p className="text-white/80 text-sm mb-0">
                We sent a 6-digit code to{" "}
                <strong className="text-white">{formData.email}</strong>
              </p>
              {isResumingVerification && (
                <div className="mt-3 p-3 bg-yellow-50/10 border-[1px] border-solid border-yellow-200/20 rounded-lg">
                  <p className="text-xs text-yellow-200 mb-0">
                    ⚠️ This email was previously registered but not verified. A
                    fresh code has been sent.
                  </p>
                </div>
              )}
            </div>
            <div className="p-8">
              {renderStatusBanner()}
              <form
                onSubmit={handleVerification}
                aria-labelledby="verify-heading"
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="verificationCode"
                    className="text-xs font-semibold text-gray-700 flex items-center gap-1 mb-2"
                  >
                    <Mail
                      size={14}
                      className="text-[#2B3176]"
                      aria-hidden="true"
                    />
                    Verification Code
                  </label>
                  <input
                    id="verificationCode"
                    name="verificationCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    enterKeyHint="done"
                    placeholder="Enter 6-digit code"
                    value={verificationCode}
                    onChange={(e) =>
                      setVerificationCode(
                        e.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    maxLength={6}
                    required
                    className="signup-input w-full px-4 py-3 bg-gray-50 border-[1px] border-solid border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C6CB3] text-center text-2xl tracking-widest font-bold text-gray-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="signup-focusable w-full group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#A41D31] to-[#EC2326] py-3 px-4 text-white font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#EC2326]/30 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify Email"}
                </button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="signup-focusable w-full py-2 rounded-lg text-[#1C6CB3] font-medium text-sm hover:text-[#2B3176] transition-colors"
                >
                  Resend Code
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setMessage({ type: "", text: "" });
                    setStep("signup");
                    setFormStep(1);
                  }}
                  className="signup-focusable w-full py-2 rounded-lg inline-flex items-center justify-center gap-1.5 text-gray-500 hover:text-[#2B3176] font-medium text-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Back to Edit Details</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentModal = activeModal ? LEGAL_MODALS[activeModal] : null;
  const isUndecidedSelected = formData.preferredCourse === featuredCourse.value;

  // ── Signup Step ────────────────────────────────────────────────────
  return (
    <div className="signup-scope min-h-screen bg-white relative overflow-x-hidden">
      {/* Main Content Wrapper (inert while modal is open) */}
      <div inert={activeModal !== null}>
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#EC2326]/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-40 -left-40 w-80 h-80 bg-[#2B3176]/5 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-[#A41D31]/5 to-[#1C6CB3]/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl overflow-visible border-[1px] border-solid border-gray-100">
            <div className="flex flex-col lg:flex-row">
              {/* Left Side - Hero Section */}
              <div className="hidden lg:flex flex-col w-5/12 p-8 bg-gradient-to-br from-[#2B3176] via-[#1C6CB3] to-[#2B3176] text-white rounded-t-3xl lg:rounded-tr-none lg:rounded-l-3xl">
                {/* Logo & Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative">
                      <div className="inline-flex items-center justify-center p-2 bg-white/10 backdrop-blur-sm rounded-xl mb-3">
                        <Cpu
                          size={32}
                          className="text-white"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full mb-2">
                        <Sparkles size={12} aria-hidden="true" />
                        <span className="text-xs font-semibold">
                          AI-POWERED PLATFORM
                        </span>
                      </div>
                      <h1 className="text-2xl font-bold tracking-tight mb-0">
                        CCDI Career Assessment Test
                      </h1>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed mb-0">
                    Start your journey with CCDI Sorsogon's intelligent career
                    guidance system powered by AI.
                  </p>
                </div>

                {/* 3-Stage Onboarding Stepper */}
                <ol className="pl-0 mb-8 list-none grid grid-cols-1 gap-3">
                  {ONBOARDING_STAGES.map((item) => {
                    const isCompleted = formStep > item.stage;
                    const isActive = formStep === item.stage;

                    return (
                      <li
                        key={item.stage}
                        className={`rounded-xl p-3 border-[1px] border-solid transition-all duration-300 backdrop-blur-sm ${
                          isActive
                            ? "bg-white/15 border-[#EC2326]/50"
                            : isCompleted
                              ? "bg-emerald-500/20 border-emerald-400/30"
                              : "bg-white/5 border-white/10 opacity-75"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                              isCompleted
                                ? "bg-emerald-500 text-white"
                                : isActive
                                  ? "bg-gradient-to-br from-[#EC2326] to-[#A41D31] text-white"
                                  : "bg-white/10 text-white/70"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle size={15} aria-hidden="true" />
                            ) : (
                              item.stage
                            )}
                          </div>
                          <div>
                            <h5 className="font-bold text-sm mb-0.5">
                              {item.title}
                            </h5>
                            <p className="text-white/70 text-xs mb-0">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {/* Privacy notice */}
                <div className="mt-auto">
                  <div className="bg-gradient-to-r from-[#A41D31]/20 to-[#EC2326]/20 backdrop-blur-sm rounded-xl p-4 border-[1px] border-solid border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 bg-white/10 rounded-lg">
                        <Shield size={16} aria-hidden="true" />
                      </div>
                      <h4 className="font-bold text-sm mb-0">
                        Your Privacy Matters
                      </h4>
                    </div>
                    <p className="text-white/70 text-xs leading-relaxed mb-0">
                      Your data is protected with enterprise-grade security and
                      used exclusively for academic guidance at CCDI Sorsogon.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Side - Signup Form */}
              <div className="flex-1 flex items-center justify-center p-6 lg:p-8">
                <div className="w-full max-w-lg">
                  {/* Form header */}
                  <div className="text-center mb-5">
                    <div className="inline-flex items-center justify-center p-2 bg-white/10 backdrop-blur-sm rounded-xl mb-3">
                      <img
                        src={LOGO_Alt}
                        alt="CCDI Logo"
                        className="relative w-20 h-20 rounded-full"
                      />
                    </div>
                    <h2
                      id="signup-heading"
                      ref={stepHeadingRef}
                      tabIndex={-1}
                      className="text-2xl font-bold text-[#2B3176] mb-1 focus:outline-none"
                    >
                      {formStep === 1
                        ? "Create Your Account"
                        : "Academic Profile"}
                    </h2>
                    <p className="text-gray-500 text-sm mb-0">
                      {formStep === 1
                        ? "Begin your career assessment journey"
                        : "Tell us about your academic background"}
                    </p>
                  </div>

                  {/* Step Progress Tracker */}
                  <nav aria-label="Signup progress" className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#A41D31]">
                        Step {formStep} of 2
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        {formStep === 1
                          ? "Account Creation"
                          : "Academic Profile"}
                      </span>
                    </div>

                    <ol className="pl-0 mb-2.5 list-none grid grid-cols-2 gap-2">
                      <li>
                        {formStep === 2 ? (
                          <button
                            type="button"
                            onClick={handleBackToStep1}
                            className="signup-focusable w-full flex items-center gap-2 px-3 py-2 rounded-lg border-[1px] border-solid border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-colors text-left"
                          >
                            <CheckCircle
                              size={14}
                              className="text-emerald-600 flex-shrink-0"
                              aria-hidden="true"
                            />
                            <span>Create Account</span>
                          </button>
                        ) : (
                          <div
                            aria-current="step"
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border-[1px] border-solid border-[#1C6CB3]/30 bg-[#1C6CB3]/5 text-[#2B3176] text-xs font-semibold"
                          >
                            <span className="w-4 h-4 rounded-full bg-[#2B3176] text-white text-[10px] inline-flex items-center justify-center flex-shrink-0">
                              1
                            </span>
                            <span>Create Account</span>
                          </div>
                        )}
                      </li>
                      <li>
                        <div
                          aria-current={formStep === 2 ? "step" : undefined}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border-[1px] border-solid text-xs font-semibold transition-colors ${
                            formStep === 2
                              ? "border-[#1C6CB3]/30 bg-[#1C6CB3]/5 text-[#2B3176]"
                              : "border-gray-200 bg-gray-50 text-gray-400"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full text-[10px] inline-flex items-center justify-center flex-shrink-0 ${
                              formStep === 2
                                ? "bg-[#2B3176] text-white"
                                : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            2
                          </span>
                          <span>Academic Profile</span>
                        </div>
                      </li>
                    </ol>

                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`bg-gradient-to-r from-[#2B3176] via-[#1C6CB3] to-[#EC2326] h-full rounded-full transition-all duration-300 ${
                          formStep === 1 ? "w-1/2" : "w-full"
                        }`}
                      />
                    </div>
                  </nav>

                  {renderStatusBanner()}

                  {formStep === 1 ? (
                    <form
                      onSubmit={handleContinueToStep2}
                      aria-labelledby="signup-heading"
                      noValidate
                      className="space-y-4"
                    >
                      {/* Full Name */}
                      <div className="space-y-1">
                        <label
                          htmlFor="fullName"
                          className="text-xs font-semibold text-gray-700 flex items-center gap-1"
                        >
                          Full Name
                        </label>
                        <div
                          className={`relative rounded-lg transition-all duration-200 ${
                            isFocused.fullName
                              ? "ring-2 ring-[#1C6CB3] ring-offset-2"
                              : ""
                          }`}
                        >
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User
                              size={16}
                              className="text-gray-400"
                              aria-hidden="true"
                            />
                          </div>
                          <input
                            ref={fullNameRef}
                            id="fullName"
                            name="fullName"
                            type="text"
                            autoComplete="name"
                            enterKeyHint="next"
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={(e) => {
                              const nextValue = e.target.value;
                              latestNameRef.current = nextValue;
                              lastCheckedNameRef.current = "";
                              setFormData({
                                ...formData,
                                fullName: nextValue,
                              });
                              setNameError("");
                            }}
                            onBlur={(e) => {
                              checkNameAvailability(e.target.value);
                              handleBlur("fullName");
                            }}
                            onFocus={() => handleFocus("fullName")}
                            aria-invalid={!!nameError}
                            aria-describedby={
                              nameError ? "fullName-error" : undefined
                            }
                            required
                            className={`signup-input w-full pl-9 pr-3 py-2.5 bg-gray-50 border-[1px] border-solid rounded-lg focus:outline-none focus:bg-white text-gray-900 text-sm transition-all duration-200 ${
                              nameError ? "border-red-300" : "border-gray-200"
                            }`}
                          />
                        </div>
                        {nameError && (
                          <p
                            id="fullName-error"
                            className="text-xs text-red-500 flex items-center gap-1 mt-1 mb-0"
                          >
                            <AlertCircle size={12} aria-hidden="true" />
                            <span>{nameError}</span>
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div className="space-y-1">
                        <label
                          htmlFor="email"
                          className="text-xs font-semibold text-gray-700 flex items-center gap-1"
                        >
                          Email Address
                        </label>
                        <div
                          className={`relative rounded-lg transition-all duration-200 ${
                            isFocused.email
                              ? "ring-2 ring-[#1C6CB3] ring-offset-2"
                              : ""
                          }`}
                        >
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Mail
                              size={16}
                              className="text-gray-400"
                              aria-hidden="true"
                            />
                          </div>
                          <input
                            ref={emailRef}
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            spellCheck={false}
                            autoCapitalize="none"
                            autoCorrect="off"
                            enterKeyHint="next"
                            placeholder="Enter your email address"
                            value={formData.email}
                            onChange={(e) => {
                              const nextValue = e.target.value;
                              latestEmailRef.current = nextValue;
                              lastCheckedEmailRef.current = "";
                              setFormData({
                                ...formData,
                                email: nextValue,
                              });
                              setEmailError("");
                            }}
                            onBlur={(e) => {
                              checkEmailAvailability(e.target.value);
                              handleBlur("email");
                            }}
                            onFocus={() => handleFocus("email")}
                            aria-invalid={!!emailError}
                            aria-describedby={
                              emailError ? "email-error" : undefined
                            }
                            required
                            className={`signup-input w-full pl-9 pr-3 py-2.5 bg-gray-50 border-[1px] border-solid rounded-lg focus:outline-none focus:bg-white text-gray-900 text-sm transition-all duration-200 ${
                              emailError ? "border-red-300" : "border-gray-200"
                            }`}
                          />
                        </div>
                        {emailError && (
                          <p
                            id="email-error"
                            className="text-xs text-red-500 flex items-center gap-1 mt-1 mb-0"
                          >
                            <AlertCircle size={12} aria-hidden="true" />
                            <span>{emailError}</span>
                          </p>
                        )}
                      </div>

                      {/* Password & Confirm Password Grid */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Password */}
                          <div className="space-y-1">
                            <label
                              htmlFor="password"
                              className="text-xs font-semibold text-gray-700 flex items-center gap-1"
                            >
                              Password
                            </label>
                            <div
                              className={`relative rounded-lg transition-all duration-200 ${
                                isFocused.password
                                  ? "ring-2 ring-[#1C6CB3] ring-offset-2"
                                  : ""
                              }`}
                            >
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock
                                  size={16}
                                  className="text-gray-400"
                                  aria-hidden="true"
                                />
                              </div>
                              <input
                                ref={passwordRef}
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                minLength={6}
                                enterKeyHint="next"
                                placeholder="Min. 6 characters"
                                value={formData.password}
                                onChange={(e) => {
                                  setFormData({
                                    ...formData,
                                    password: e.target.value,
                                  });
                                  setPasswordLengthError("");
                                  validatePasswordMatch(
                                    e.target.value,
                                    confirmPassword,
                                  );
                                }}
                                onFocus={() => handleFocus("password")}
                                onBlur={() => handleBlur("password")}
                                aria-invalid={!!passwordLengthError}
                                aria-describedby={
                                  passwordLengthError
                                    ? "password-length-error password-strength-hint"
                                    : "password-strength-hint"
                                }
                                required
                                className={`signup-input w-full pl-9 pr-10 py-2.5 bg-gray-50 border-[1px] border-solid rounded-lg focus:outline-none focus:bg-white text-gray-900 text-sm transition-all duration-200 ${
                                  passwordLengthError
                                    ? "border-red-300"
                                    : "border-gray-200"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-pressed={showPassword}
                                aria-label={
                                  showPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                                className="signup-focusable absolute inset-y-0 right-0 pr-3 flex items-center rounded-r-lg"
                              >
                                {showPassword ? (
                                  <EyeOff
                                    size={16}
                                    className="text-gray-400 hover:text-gray-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Eye
                                    size={16}
                                    className="text-gray-400 hover:text-gray-600"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Confirm Password */}
                          <div className="space-y-1">
                            <label
                              htmlFor="confirmPassword"
                              className="text-xs font-semibold text-gray-700 flex items-center gap-1"
                            >
                              Confirm Password
                            </label>
                            <div
                              className={`relative rounded-lg transition-all duration-200 ${
                                isFocused.confirmPassword
                                  ? "ring-2 ring-[#1C6CB3] ring-offset-2"
                                  : ""
                              }`}
                            >
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock
                                  size={16}
                                  className="text-gray-400"
                                  aria-hidden="true"
                                />
                              </div>
                              <input
                                ref={confirmPasswordRef}
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                autoComplete="new-password"
                                minLength={6}
                                enterKeyHint="done"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) => {
                                  setConfirmPassword(e.target.value);
                                  validatePasswordMatch(
                                    formData.password,
                                    e.target.value,
                                  );
                                }}
                                onFocus={() => handleFocus("confirmPassword")}
                                onBlur={() => handleBlur("confirmPassword")}
                                aria-invalid={!!passwordError}
                                aria-describedby={
                                  passwordError
                                    ? "password-error password-strength-hint"
                                    : "password-strength-hint"
                                }
                                required
                                className={`signup-input w-full pl-9 pr-10 py-2.5 bg-gray-50 border-[1px] border-solid rounded-lg focus:outline-none focus:bg-white text-gray-900 text-sm transition-all duration-200 ${
                                  passwordError
                                    ? "border-red-300"
                                    : "border-gray-200"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowConfirmPassword((prev) => !prev)
                                }
                                aria-pressed={showConfirmPassword}
                                aria-label={
                                  showConfirmPassword
                                    ? "Hide confirm password"
                                    : "Show confirm password"
                                }
                                className="signup-focusable absolute inset-y-0 right-0 pr-3 flex items-center rounded-r-lg"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff
                                    size={16}
                                    className="text-gray-400 hover:text-gray-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Eye
                                    size={16}
                                    className="text-gray-400 hover:text-gray-600"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Stable 4-segment Password Strength Indicator */}
                        <div className="flex items-center gap-2.5 pt-0.5">
                          <div
                            className="grid grid-cols-4 gap-1.5 flex-1"
                            aria-hidden="true"
                          >
                            {[1, 2, 3, 4].map((segment) => (
                              <div
                                key={segment}
                                className={`h-1.5 rounded-full transition-colors duration-200 ${
                                  passwordStrength.score >= segment
                                    ? passwordStrength.barClass
                                    : "bg-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                          <span
                            id="password-strength-hint"
                            className={`text-[11px] font-medium whitespace-nowrap ${passwordStrength.textClass}`}
                          >
                            {passwordStrength.label}
                          </span>
                        </div>

                        {passwordLengthError && (
                          <p
                            id="password-length-error"
                            className="text-xs text-red-500 flex items-center gap-1 mb-0"
                          >
                            <AlertCircle size={12} aria-hidden="true" />
                            <span>{passwordLengthError}</span>
                          </p>
                        )}

                        {passwordError && (
                          <p
                            id="password-error"
                            className="text-xs text-red-500 flex items-center gap-1 mb-0"
                          >
                            <AlertCircle size={12} aria-hidden="true" />
                            <span>{passwordError}</span>
                          </p>
                        )}
                      </div>

                      {/* Step-2 Info Notice */}
                      <div className="p-3 bg-gray-50 border-[1px] border-solid border-gray-200 rounded-lg flex items-center gap-2.5 text-xs text-gray-600">
                        <GraduationCap
                          size={16}
                          className="text-[#1C6CB3] flex-shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Academic background (Preferred Course, Province,
                          Municipality &amp; School) will be gathered in the
                          next step.
                        </span>
                      </div>

                      {/* Terms Agreement */}
                      <div className="flex items-start gap-2">
                        <input
                          ref={termsRef}
                          type="checkbox"
                          id="agreeToTerms"
                          name="agreeToTerms"
                          checked={formData.agreeToTerms}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              agreeToTerms: e.target.checked,
                            })
                          }
                          className="signup-focusable mt-1 h-4 w-4 rounded border-gray-300 text-[#A41D31] focus:ring-[#A41D31]"
                          required
                        />
                        <label
                          htmlFor="agreeToTerms"
                          className="text-xs text-gray-600 leading-relaxed"
                        >
                          I agree to the{" "}
                          <button
                            type="button"
                            onClick={(e) => handleOpenModal("terms", e)}
                            className="signup-focusable text-[#1C6CB3] hover:underline font-medium rounded"
                          >
                            Terms and Conditions
                          </button>
                          {" and "}
                          <button
                            type="button"
                            onClick={(e) => handleOpenModal("privacy", e)}
                            className="signup-focusable text-[#1C6CB3] hover:underline font-medium rounded"
                          >
                            Privacy Policy
                          </button>
                        </label>
                      </div>

                      {/* Primary Continue Button */}
                      <button
                        type="submit"
                        disabled={checkingStep1}
                        className="signup-focusable w-full group relative overflow-hidden rounded-lg bg-gradient-to-r from-[#A41D31] to-[#EC2326] py-3 px-4 text-white font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#EC2326]/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="relative flex items-center justify-center gap-2">
                          {checkingStep1 ? (
                            <>
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                              <span>Checking details...</span>
                            </>
                          ) : (
                            <>
                              <span>Continue to Academic Profile</span>
                              <ArrowRight
                                size={16}
                                className="group-hover:translate-x-1 transition-transform"
                                aria-hidden="true"
                              />
                            </>
                          )}
                        </div>
                      </button>
                    </form>
                  ) : (
                    <form
                      onSubmit={handleSignup}
                      aria-labelledby="signup-heading"
                      className="space-y-4"
                    >
                      {/* Preferred Course - Premium Hoverable Card Selector */}
                      <fieldset className="space-y-2 border-0 p-0 m-0">
                        <legend className="float-none w-full flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-700 mb-1">
                          <span className="flex items-center gap-1.5">
                            <Book
                              size={14}
                              className="text-[#2B3176]"
                              aria-hidden="true"
                            />
                            <span>Preferred Course</span>
                          </span>
                          <span className="text-[11px] font-normal text-gray-400">
                            Hover to preview · Click to select
                          </span>
                        </legend>

                        {/* Top Featured Undecided Option */}
                        <label
                          className="block cursor-pointer"
                          onMouseEnter={() =>
                            setHoveredCourse(featuredCourse.value)
                          }
                          onMouseLeave={() => setHoveredCourse(null)}
                        >
                          <input
                            type="radio"
                            name="preferredCourse"
                            value={featuredCourse.value}
                            checked={isUndecidedSelected}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                preferredCourse: e.target.value,
                              })
                            }
                            onFocus={() =>
                              setHoveredCourse(featuredCourse.value)
                            }
                            onBlur={() => setHoveredCourse(null)}
                            className="sr-only peer"
                          />
                          <div
                            className={`flex items-center justify-between gap-3 rounded-xl border-[1px] border-solid p-2.5 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1C6CB3] peer-focus-visible:ring-offset-1 ${
                              isUndecidedSelected
                                ? "border-[#1C6CB3] bg-[#1C6CB3]/[0.06] ring-1 ring-[#1C6CB3]/25 signup-card-shadow"
                                : "border-gray-200 bg-gray-50/70 hover:-translate-y-0.5 hover:border-[#1C6CB3]/60 hover:bg-[#1C6CB3]/[0.04] signup-card-hover"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold flex-shrink-0 transition-colors ${
                                  isUndecidedSelected
                                    ? "bg-[#2B3176] text-white"
                                    : "bg-[#2B3176]/10 text-[#2B3176]"
                                }`}
                              >
                                {featuredCourse.code}
                              </span>
                              <span className="text-xs font-semibold text-gray-900 truncate">
                                I&apos;m not sure yet
                              </span>
                            </div>
                            {isUndecidedSelected && (
                              <CheckCircle
                                size={15}
                                className="text-[#1C6CB3] flex-shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </label>

                        {/* 2-Column Grid of 8 Academic Programs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {programCourses.map((course) => {
                            const isSelected =
                              formData.preferredCourse === course.value;

                            return (
                              <label
                                key={course.value}
                                className="block cursor-pointer"
                                onMouseEnter={() =>
                                  setHoveredCourse(course.value)
                                }
                                onMouseLeave={() => setHoveredCourse(null)}
                              >
                                <input
                                  type="radio"
                                  name="preferredCourse"
                                  value={course.value}
                                  checked={isSelected}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      preferredCourse: e.target.value,
                                    })
                                  }
                                  onFocus={() => setHoveredCourse(course.value)}
                                  onBlur={() => setHoveredCourse(null)}
                                  className="sr-only peer"
                                />
                                <div
                                  className={`h-full rounded-xl border-[1px] border-solid p-2.5 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1C6CB3] peer-focus-visible:ring-offset-1 flex flex-col justify-between gap-1.5 ${
                                    isSelected
                                      ? "border-[#1C6CB3] bg-[#1C6CB3]/[0.06] ring-1 ring-[#1C6CB3]/25 signup-card-shadow"
                                      : "border-gray-200 bg-gray-50/70 hover:-translate-y-0.5 hover:border-[#1C6CB3]/60 hover:bg-[#1C6CB3]/[0.04] signup-card-hover"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors ${
                                        isSelected
                                          ? "bg-[#2B3176] text-white"
                                          : "bg-[#2B3176]/10 text-[#2B3176]"
                                      }`}
                                    >
                                      {course.code}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[10px] font-medium text-gray-500 bg-white border-[1px] border-solid border-gray-200/80 px-1.5 py-0.5 rounded">
                                        {course.duration}
                                      </span>
                                      {isSelected && (
                                        <CheckCircle
                                          size={14}
                                          className="text-[#1C6CB3] flex-shrink-0"
                                          aria-hidden="true"
                                        />
                                      )}
                                    </div>
                                  </div>
                                  <span className="text-xs font-semibold text-gray-900 leading-snug">
                                    {course.shortTitle}
                                  </span>
                                </div>
                              </label>
                            );
                          })}
                        </div>

                        {/* Live Hover / Selection Preview Bar (Zero Layout Shift) */}
                        <div className="min-h-[48px] rounded-lg px-3 py-2 bg-gray-50 border-[1px] border-solid border-gray-200 flex items-center gap-2.5 transition-colors duration-150">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#2B3176] text-white flex-shrink-0">
                            {previewCourse.code}
                          </span>
                          <p className="text-[11px] text-gray-600 leading-snug m-0 line-clamp-2">
                            <strong className="font-semibold text-[#2B3176]">
                              {previewCourse.shortTitle}:
                            </strong>{" "}
                            {previewCourse.tagline}
                          </p>
                        </div>
                      </fieldset>

                      {/* Unified Bicol Region Location Selector */}
                      <div
                        className="space-y-1.5 relative"
                        ref={locationRef}
                        onKeyDown={(e) => {
                          if (e.key === "Escape" && isLocationOpen) {
                            e.preventDefault();
                            setIsLocationOpen(false);
                            locationTriggerRef.current?.focus();
                          }
                        }}
                        onBlur={(e) => {
                          if (
                            e.relatedTarget &&
                            !locationRef.current?.contains(
                              e.relatedTarget as Node,
                            )
                          ) {
                            setIsLocationOpen(false);
                          }
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="location-trigger"
                            className="text-xs font-semibold text-gray-700 flex items-center gap-1.5"
                          >
                            <span>Location</span>
                          </label>
                          <span className="text-[10px] font-semibold text-[#1C6CB3] bg-[#1C6CB3]/10 px-2 py-0.5 rounded-full">
                            Region V • Bicol
                          </span>
                        </div>

                        <div className="relative">
                          <button
                            ref={locationTriggerRef}
                            id="location-trigger"
                            type="button"
                            aria-expanded={isLocationOpen}
                            aria-controls="location-picker-panel"
                            onClick={handleToggleLocationPanel}
                            className={`w-full flex items-center gap-2.5 pl-3 py-2.5 bg-gray-50 border-[1px] border-solid rounded-lg text-left transition-all duration-200 hover:bg-white hover:border-[#1C6CB3]/60 signup-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6CB3] focus-visible:ring-offset-2 ${
                              formData.address || selectedProvince
                                ? "pr-16"
                                : "pr-9"
                            } ${
                              isLocationOpen
                                ? "bg-white border-[#1C6CB3] ring-2 ring-[#1C6CB3] ring-offset-2"
                                : "border-gray-200"
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                                formData.address
                                  ? "bg-[#1C6CB3]/10 text-[#1C6CB3]"
                                  : selectedProvince
                                    ? "bg-[#2B3176]/10 text-[#2B3176]"
                                    : "bg-gray-200/70 text-gray-400"
                              }`}
                            >
                              <MapPin size={16} aria-hidden="true" />
                            </span>

                            <span className="flex-1 min-w-0">
                              {formData.address ? (
                                <>
                                  <span className="block text-sm font-medium text-gray-900 truncate">
                                    {formData.address}
                                  </span>
                                  <span className="block text-[11px] text-gray-500 truncate">
                                    Bicol Region (Region V)
                                  </span>
                                </>
                              ) : selectedProvince ? (
                                <>
                                  <span className="block text-sm font-medium text-[#2B3176] truncate">
                                    {selectedProvince} — Choose
                                    city/municipality
                                  </span>
                                  <span className="block text-[11px] text-gray-500 truncate">
                                    Click to select city or municipality
                                  </span>
                                </>
                              ) : (
                                <span className="block text-sm text-gray-400 truncate">
                                  Select Province &amp; City / Municipality
                                </span>
                              )}
                            </span>

                            <ChevronDown
                              size={16}
                              className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-transform duration-200 pointer-events-none ${
                                isLocationOpen
                                  ? "rotate-180 text-[#1C6CB3]"
                                  : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          {(formData.address || selectedProvince) && (
                            <button
                              type="button"
                              onClick={handleClearLocation}
                              aria-label="Clear selected location"
                              className="signup-focusable absolute right-9 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-[#A41D31] hover:bg-gray-100 transition-colors"
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {/* Floating Interactive Bicol Location Panel */}
                        {isLocationOpen && (
                          <div
                            id="location-picker-panel"
                            className={`signup-dropdown-panel absolute left-0 right-0 ${
                              openLocationUpward
                                ? "bottom-full mb-1.5"
                                : "top-full mt-1.5"
                            } bg-white border-[1px] border-solid border-gray-200 rounded-2xl shadow-xl p-3 z-50 space-y-3 max-h-[min(350px,68vh)] overflow-y-auto`}
                          >
                            {/* Search Input */}
                            <div className="relative">
                              <label
                                htmlFor="location-search"
                                className="sr-only"
                              >
                                Search Bicol province or municipality
                              </label>
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search
                                  size={14}
                                  className="text-gray-400"
                                  aria-hidden="true"
                                />
                              </div>
                              <input
                                ref={locationSearchRef}
                                id="location-search"
                                type="text"
                                autoComplete="off"
                                placeholder="Search city or municipality (e.g. Sorsogon City, Legazpi, Naga)..."
                                value={locationQuery}
                                onChange={(e) =>
                                  setLocationQuery(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (locationMatches.length === 1) {
                                      handlePickLocation(
                                        locationMatches[0].municipality,
                                        locationMatches[0].province,
                                        true,
                                      );
                                    }
                                  }
                                }}
                                className="w-full pl-8 pr-8 py-2 bg-gray-50 border-[1px] border-solid border-gray-200 rounded-lg text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1C6CB3] focus:border-[#1C6CB3] transition-all"
                              />
                              {locationQuery && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLocationQuery("");
                                    locationSearchRef.current?.focus();
                                  }}
                                  aria-label="Clear location search"
                                  className="signup-focusable rounded-md absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
                                >
                                  <X size={13} aria-hidden="true" />
                                </button>
                              )}
                            </div>

                            {trimmedLocationQuery ? (
                              /* Cross-province search results */
                              <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
                                {locationMatches.map((item) => {
                                  const isCurrent =
                                    selectedProvince === item.province &&
                                    muniQuery === item.municipality;
                                  return (
                                    <button
                                      key={`${item.province}-${item.municipality}`}
                                      type="button"
                                      onClick={() =>
                                        handlePickLocation(
                                          item.municipality,
                                          item.province,
                                        )
                                      }
                                      className={`signup-focusable w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border-[1px] border-solid text-left transition-all duration-150 ${
                                        isCurrent
                                          ? "border-[#1C6CB3] bg-[#1C6CB3]/10 text-[#2B3176]"
                                          : "border-transparent hover:border-[#1C6CB3]/40 hover:bg-[#1C6CB3]/5"
                                      }`}
                                    >
                                      <span className="flex items-center gap-2 min-w-0">
                                        <MapPin
                                          size={13}
                                          className="text-[#1C6CB3] flex-shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span className="text-xs font-medium text-gray-900 truncate">
                                          {item.municipality}
                                        </span>
                                      </span>
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 flex-shrink-0">
                                        {item.province}
                                      </span>
                                    </button>
                                  );
                                })}

                                {!hasExactLocationMatch && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handlePickCustomLocation(
                                        trimmedLocationQuery,
                                      )
                                    }
                                    className="signup-focusable w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border-[1px] border-dashed border-gray-300 text-left hover:border-[#1C6CB3] hover:bg-[#1C6CB3]/5 transition-all duration-150"
                                  >
                                    <span className="text-xs font-medium text-[#2B3176] truncate">
                                      Use custom location: &ldquo;
                                      {trimmedLocationQuery}&rdquo;
                                    </span>
                                    {selectedProvince && (
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2B3176]/10 text-[#2B3176] flex-shrink-0">
                                        {selectedProvince}
                                      </span>
                                    )}
                                  </button>
                                )}
                              </div>
                            ) : (
                              /* Browse by Province Pills -> Cities / Municipalities Grid */
                              <div className="space-y-3">
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                      1. Select Province
                                    </div>
                                    {selectedProvince && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedProvince("");
                                          setMuniQuery("");
                                          setFormData((prev) => ({
                                            ...prev,
                                            address: "",
                                          }));
                                        }}
                                        className="signup-focusable text-[11px] font-medium text-[#1C6CB3] hover:text-[#2B3176] rounded px-1"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                    {PROVINCES.map((province) => {
                                      const isSelectedProv =
                                        selectedProvince === province;
                                      const count =
                                        BICOL_DATA[province]?.length ?? 0;

                                      return (
                                        <button
                                          key={province}
                                          type="button"
                                          onClick={() => {
                                            setSelectedProvince(province);
                                            setMuniQuery("");
                                            setFormData((prev) => ({
                                              ...prev,
                                              address: "",
                                            }));
                                          }}
                                          className={`signup-focusable flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border-[1px] border-solid text-left transition-all duration-150 ${
                                            isSelectedProv
                                              ? "bg-[#2B3176] text-white border-[#2B3176] signup-card-shadow"
                                              : "bg-gray-50/70 text-gray-700 border-gray-200 hover:border-[#1C6CB3]/50 hover:bg-[#1C6CB3]/5"
                                          }`}
                                        >
                                          <span className="text-[11px] font-semibold truncate">
                                            {province}
                                          </span>
                                          <span
                                            className={`text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                                              isSelectedProv
                                                ? "bg-white/20 text-white"
                                                : "bg-white text-gray-500 border-[1px] border-solid border-gray-200/80"
                                            }`}
                                          >
                                            {count}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="border-t border-gray-100 pt-2.5">
                                  {selectedProvince ? (
                                    <>
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                                        2. Select City / Municipality in{" "}
                                        {selectedProvince}
                                      </div>
                                      <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-0.5">
                                        {provinceMunis.map((muni) => {
                                          const isSelectedMuni =
                                            muniQuery === muni;
                                          return (
                                            <button
                                              key={muni}
                                              type="button"
                                              onClick={() =>
                                                handlePickLocation(
                                                  muni,
                                                  selectedProvince,
                                                )
                                              }
                                              className={`signup-focusable flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border-[1px] border-solid text-left text-xs transition-all duration-150 ${
                                                isSelectedMuni
                                                  ? "border-[#1C6CB3] bg-[#1C6CB3]/10 text-[#2B3176] font-semibold"
                                                  : "border-gray-200/80 bg-white text-gray-700 hover:border-[#1C6CB3]/50 hover:bg-[#1C6CB3]/5"
                                              }`}
                                            >
                                              <span className="truncate">
                                                {muni}
                                              </span>
                                              {isSelectedMuni && (
                                                <CheckCircle
                                                  size={13}
                                                  className="text-[#1C6CB3] flex-shrink-0"
                                                  aria-hidden="true"
                                                />
                                              )}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </>
                                  ) : (
                                    <p className="text-xs text-gray-500 text-center py-2 m-0 mb-0">
                                      Choose a province above to browse its
                                      cities &amp; municipalities, or search
                                      directly above.
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* School */}
                      <div className="space-y-1">
                        <label
                          htmlFor="school"
                          className="text-xs font-semibold text-gray-700 flex items-center gap-1"
                        >
                          School
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <GraduationCap
                              size={16}
                              className="text-gray-400"
                              aria-hidden="true"
                            />
                          </div>
                          <input
                            id="school"
                            name="school"
                            type="text"
                            autoComplete="organization"
                            enterKeyHint="done"
                            placeholder="Last / Current School Attended"
                            value={formData.school}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                school: e.target.value,
                              })
                            }
                            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border-[1px] border-solid border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1C6CB3] focus:bg-white text-gray-900 text-sm transition-all duration-200"
                          />
                        </div>
                      </div>

                      {/* Action Row */}
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handleBackToStep1}
                          className="signup-focusable whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border-[1px] border-solid border-gray-200 bg-gray-50 text-gray-700 font-semibold text-sm hover:bg-gray-100 hover:border-gray-300 transition-all duration-200"
                        >
                          <ArrowLeft size={16} aria-hidden="true" />
                          <span>Back</span>
                        </button>

                        <button
                          type="submit"
                          disabled={loading}
                          className="signup-focusable whitespace-nowrap flex-1 group relative overflow-hidden rounded-lg border-[1px] border-solid border-transparent bg-gradient-to-r from-[#A41D31] to-[#EC2326] py-3 px-4 text-white font-semibold text-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#EC2326]/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <div className="relative flex items-center justify-center gap-2">
                            {loading ? (
                              <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                <span>Creating Account...</span>
                              </>
                            ) : (
                              <>
                                <span>Create Account</span>
                                <ArrowRight
                                  size={16}
                                  className="group-hover:translate-x-1 transition-transform"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </div>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Sign In Link */}
                  <div className="text-center pt-4 mt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-600 mb-2">
                      Already have an account?
                    </p>
                    <button
                      type="button"
                      onClick={onSwitchToLogin}
                      className="signup-focusable inline-flex items-center gap-1 text-[#1C6CB3] font-semibold text-sm hover:text-[#2B3176] transition-colors group rounded"
                    >
                      <span>Sign In Here!</span>
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Mobile privacy notice */}
                  <div className="lg:hidden mt-4 p-3 bg-gradient-to-r from-[#A41D31]/5 to-[#EC2326]/5 rounded-lg border-[1px] border-solid border-[#EC2326]/10">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield
                        size={14}
                        className="text-[#A41D31]"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-gray-800">
                        Protected &amp; Private
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-600 mb-0">
                      Your data is encrypted and used exclusively for academic
                      guidance at CCDI Sorsogon.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data-driven Legal Modal */}
      {currentModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={handleCloseModal}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            tabIndex={-1}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h5
                  id="legal-modal-title"
                  className="text-lg font-bold text-[#2B3176] mb-0"
                >
                  {currentModal.title}
                </h5>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label={`Close ${currentModal.title}`}
                  className="signup-focusable text-gray-400 hover:text-gray-600 transition-colors rounded px-1"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <p className="text-sm text-gray-600 mb-4">
                <strong>Last Updated:</strong> {currentModal.lastUpdated}
              </p>
              {currentModal.sections.map((section, idx) => (
                <div
                  key={section.heading}
                  className={
                    idx < currentModal.sections.length - 1 ? "mb-4" : ""
                  }
                >
                  <h6 className="font-semibold text-sm text-gray-800 mb-2">
                    {section.heading}
                  </h6>
                  <p className="text-sm text-gray-600 mb-0">{section.body}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="signup-focusable px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignupForm;
