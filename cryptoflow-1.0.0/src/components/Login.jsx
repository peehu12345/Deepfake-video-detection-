import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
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
        setSuccessMsg("Account created! Sign in with your credentials below.");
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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8 bg-[#070A13]">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-35"
        src="/A_cinematic_3d_202509101317.mp4"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070A13]/85 via-[#070A13]/75 to-[#070A13]/95" />
      <div className="absolute inset-0 forensic-grid opacity-50 pointer-events-none" />

      <Link
        to="/"
        className="fixed top-6 left-6 z-20 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-cyan-300 bg-white/[0.06] border border-white/10 backdrop-blur-md px-3.5 py-2 rounded-full transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>

      <div className="max-w-md w-full space-y-6 relative z-10">
        <div className="text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-600 p-0.5 shadow-xl shadow-cyan-500/20 mb-4">
            <div className="h-full w-full rounded-[14px] bg-[#070A13] flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 text-cyan-300" />
            </div>
          </div>
          <h2 className="font-display text-3xl font-bold text-white tracking-tight">
            {isRegister ? 'Create your workspace' : 'Welcome back'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isRegister
              ? 'Start verifying videos, images, and audio in seconds'
              : 'Sign in to access your AI forensic lab and scan logs'}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-7 sm:p-8">
          {/* Mode Switcher */}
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
  );
}

export default Login;
