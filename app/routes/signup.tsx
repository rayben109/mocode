// app/routes/signup.tsx
import { useState } from 'react';
import { Eye, EyeOff, Github, Mail, Lock, User } from 'lucide-react';
import { cn } from '~/utils/cn';
import { Button } from '~/components/ui/Button';
import { Input } from '~/components/ui/Input';
import { Label } from '~/components/ui/Label';
import { Link } from '@remix-run/react';
import { signupWithEmail } from '~/lib/utils/auth';
import type { LoaderFunction } from '@remix-run/node';

export const loader: LoaderFunction = async () => {
  return {};
};

export function SignupForm({ className, ...props }: React.ComponentPropsWithoutRef<'form'>) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);

      return;
    }

    const result = await signupWithEmail(formData.email, formData.password, formData.name);

    if (result.error) {
      setError(result.error);
    } else {
      // Redirect or handle successful signup
      window.location.href = '/';
    }

    setIsLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <form className={cn('flex flex-col gap-6', className)} onSubmit={handleSubmit} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <img src="/codegenius.png" alt="CodeGenius AI" className="w-20 h-20" />
        <h1 className="text-2xl font-bold text-gray-800">Create Account</h1>
        <p className="text-balance text-sm text-gray-500">Join CodeGenius AI to start your coding journey</p>
      </div>

      <div className="grid gap-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center text-red-700">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm font-medium">{error}</span>
            </div>
          </div>
        )}

        <div className="grid gap-2">
          <Label htmlFor="name" className="text-gray-700">
            Full Name
          </Label>
          <div className="relative">
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              required
              value={formData.name}
              onChange={handleInputChange}
              className="pl-10 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-400 border-gray-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email" className="text-gray-700">
            Email
          </Label>
          <div className="relative">
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="pl-10 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-400 border-gray-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password" className="text-gray-700">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={handleInputChange}
              className="pl-10 pr-10 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-400 border-gray-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="confirmPassword" className="text-gray-700">
            Confirm Password
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="pl-10 pr-10 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-400 border-gray-300"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={toggleConfirmPasswordVisibility}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full transition-all duration-300 text-white bg-dark hover:from-blue-600 hover:to-purple-600"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating account...
            </>
          ) : (
            'Create Account'
          )}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-500">Or continue with</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full transition-all duration-300 text-dark border-gray-300 hover:bg-dark"
          type="button"
        >
          <Github className="mr-2 h-5 w-5" />
          Sign up with GitHub
        </Button>
      </div>

      <div className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue-500 hover:text-blue-700 transition-colors">
          Sign in
        </Link>
      </div>
    </form>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="flex min-h-svh">
        <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 lg:w-1/2">
          <div className="mx-auto w-full max-w-sm">
            <SignupForm />
          </div>
        </div>

        <div className="relative hidden lg:block lg:w-1/2">
          <div className="absolute inset-0 h-full w-full bg-gray-50" />
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
            alt="CodeGenius AI Dashboard"
          />
          <div className="absolute bottom-0 left-0 right-0 p-10 text-center bg-gradient-to-t from-white via-white/70 to-transparent">
            <blockquote className="space-y-2 text-gray-700">
              <p className="text-lg font-medium">
                "CodeGenius AI has revolutionized how our team writes and reviews code."
              </p>
              <footer className="text-sm">No degree. No limits. Just apps.</footer>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}
