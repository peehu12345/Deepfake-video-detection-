import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Bot, Eye, EyeOff, Lock, Mail, ShieldCheck, User, UserCheck } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { loginServices, registerUser } from "../api";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

function Login() {
  const location = useLocation();
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isRegister, setIsRegister] = useState(location.pathname === '/register');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const methods = useForm({
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    setIsRegister(location.pathname === '/register');
  }, [location.pathname]);

  useEffect(() => {
    setError('');
    methods.reset({
      name: '',
      email: '',
      password: '',
    });
  }, [isRegister, methods]);

  const onSubmit = async (data) => {
    if (isLoading) return;
    setError('');
    setSuccessMsg('');
    setIsLoading(true);
    try {
      if (isRegister) {
        await registerUser({
          name: data.name,
          email: data.email,
          password: data.password,
        });
        setSuccessMsg("Account created! Sign in with your credentials.");
        setIsRegister(false);
        methods.reset({ name: '', email: data.email, password: '' });
      } else {
        await loginServices({
          email: data.email,
          password: data.password,
        });
        navigate('/upload');
      }
    } catch (err) {
      setError(err.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero forensic-grid flex flex-col items-center justify-center relative overflow-x-hidden py-6 sm:py-10 px-4 sm:px-6">
      <div className="w-full max-w-6xl mb-4 lg:mb-0 lg:fixed lg:top-5 lg:left-6 lg:w-auto z-20 flex">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-200 hover:text-cyan-300 bg-[#070A13]/85 border border-white/15 backdrop-blur-md px-3.5 py-2 rounded-full transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Home
        </Link>
      </div>

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10">
        {/* Left Side: Full-Clarity 3D Video Showcase */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel rounded-3xl p-3 sm:p-4 overflow-hidden">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black aspect-video lg:aspect-[4/3]">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
                src="/A_cinematic_3d_202509101317.mp4"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070A13]/85 via-transparent to-black/20 pointer-events-none" />

              <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 sm:gap-2 bg-[#070A13]/80 backdrop-blur-md border border-white/15 rounded-full px-3 py-1 sm:py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-cyan-300 shrink-0" />
                <span className="text-[11px] sm:text-xs font-mono text-white">DeepFakeDetector</span>
              </div>

              {/* Desktop caption overlay */}
              <div className="hidden sm:block absolute bottom-4 left-4 right-4 space-y-2.5">
                <h2 className="font-display text-xl lg:text-2xl font-bold text-white leading-snug">
                  Human Authenticity vs AI Synthesis
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#070A13]/85 backdrop-blur-md border border-emerald-500/35 rounded-xl px-3 py-2 flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="text-xs text-emerald-200 font-medium">Human Biometrics</span>
                  </div>
                  <div className="bg-[#070A13]/85 backdrop-blur-md border border-rose-500/35 rounded-xl px-3 py-2 flex items-center gap-2">
                    <Bot className="h-4 w-4 text-rose-400 shrink-0" />
                    <span className="text-xs text-rose-200 font-medium">AI Deepfake Catch</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile caption cleanly below video (zero text collision) */}
            <div className="sm:hidden pt-3 px-1 space-y-2.5">
              <p className="font-display text-base font-bold text-white">
                Human Authenticity vs AI Synthesis
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-emerald-500/[0.08] border border-emerald-500/30 rounded-xl px-2.5 py-2 flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="text-[11px] text-emerald-200 font-medium truncate">Human Biometrics</span>
                </div>
                <div className="bg-rose-500/[0.08] border border-rose-500/30 rounded-xl px-2.5 py-2 flex items-center gap-1.5">
                  <Bot className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                  <span className="text-[11px] text-rose-200 font-medium truncate">AI Deepfake Catch</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="lg:col-span-6 max-w-md w-full mx-auto">
          <div className="glass-panel rounded-3xl p-5 sm:p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {isRegister ? 'Create your account' : 'Sign in to Forensic Lab'}
              </h1>
              <p className="text-sm text-slate-400 mt-1.5">
                {isRegister
                  ? 'Register to scan videos, images, and manage audit reports'
                  : 'Access your private deepfake verification workspace'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-white/[0.04] border border-white/10 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setSuccessMsg('');
                  setIsRegister(false);
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  !isRegister
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-semibold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccessMsg('');
                  setIsRegister(true);
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  isRegister
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-semibold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {successMsg && (
              <Alert className="mb-5 border-emerald-500/40 bg-emerald-500/10 text-emerald-200">
                <AlertDescription>{successMsg}</AlertDescription>
              </Alert>
            )}
            {error && (
              <Alert className="mb-5 border-rose-500/40 bg-rose-500/10 text-rose-200">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Form {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
                {isRegister && (
                  <FormField
                    control={methods.control}
                    name="name"
                    rules={{
                      required: "Name is required.",
                      minLength: { value: 2, message: "Name must be at least 2 characters." },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium uppercase tracking-wider text-slate-300">
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                              placeholder="Priya Pandey"
                              autoComplete="name"
                              className="h-11 pl-10 bg-white/[0.04] border-white/10 text-white placeholder:text-slate-500 rounded-xl focus-visible:ring-cyan-400"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs text-rose-400" />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={methods.control}
                  name="email"
                  rules={{
                    required: "Email is required.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address.",
                    },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium uppercase tracking-wider text-slate-300">
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input
                            placeholder="name@company.com"
                            type="email"
                            autoComplete="email"
                            className="h-11 pl-10 bg-white/[0.04] border-white/10 text-white placeholder:text-slate-500 rounded-xl focus-visible:ring-cyan-400"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs text-rose-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={methods.control}
                  name="password"
                  rules={{
                    required: "Password is required.",
                    minLength: { value: 8, message: "Password must be at least 8 characters." },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium uppercase tracking-wider text-slate-300">
                        Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input
                            placeholder="Minimum 8 characters"
                            type={showPassword ? "text" : "password"}
                            autoComplete={isRegister ? "new-password" : "current-password"}
                            className="h-11 pl-10 pr-10 bg-white/[0.04] border-white/10 text-white placeholder:text-slate-500 rounded-xl focus-visible:ring-cyan-400"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs text-rose-400" />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20"
                  disabled={isLoading || !methods.formState.isValid}
                >
                  {isRegister
                    ? isLoading ? 'Creating Account...' : 'Create Account'
                    : isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
