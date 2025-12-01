
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const signUpSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string(),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;
type SignInFormValues = z.infer<typeof signInSchema>;

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512" {...props}>
            <path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-76.2 76.2C327.3 113.8 290.8 96 248 96c-88.8 0-160.1 72.1-160.1 160.1s71.3 160.1 160.1 160.1c98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.4z" />
        </svg>
    );
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const signUpForm = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '' },
  });

  const signInForm = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleSignUp = async (data: SignUpFormValues) => {
    setIsLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign-up failed.',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (data: SignInFormValues) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign-in failed.',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Google Sign-in failed.',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const googleButton = (
    <Button variant="outline" className="w-full text-black bg-white hover:bg-gray-100 my-4" onClick={handleGoogleSignIn} disabled={isLoading}>
        <GoogleIcon className="mr-2 -ml-1 w-4 h-4" />
        Sign in with Google
    </Button>
  );

  return (
    <main className="max-w-md mx-auto p-4 flex items-center justify-center min-h-screen">
      <Tabs defaultValue="sign-in" className="w-full">
        <TabsList className="grid w-full grid-cols-2 glass !bg-white/10 !text-white/80">
          <TabsTrigger value="sign-in" className="data-[state=active]:!bg-white/20 data-[state=active]:!text-white">Sign In</TabsTrigger>
          <TabsTrigger value="sign-up" className="data-[state=active]:!bg-white/20 data-[state=active]:!text-white">Sign Up</TabsTrigger>
        </TabsList>
        <TabsContent value="sign-in">
          <Card className="glass !bg-white/5 !border-white/10 text-white">
            <CardHeader>
              <CardTitle>Welcome Back</CardTitle>
              <CardDescription className="text-white/70">Sign in to continue your journey.</CardDescription>
            </CardHeader>
            <CardContent>
              {googleButton}
              <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-white/20"></span>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white/5 px-2 text-white/70">Or continue with</span>
                  </div>
              </div>
              <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-signin">Email</Label>
                  <Input id="email-signin" type="email" placeholder="m@example.com" {...signInForm.register('email')} className="glass !bg-white/10" />
                  {signInForm.formState.errors.email && <p className="text-red-400 text-sm">{signInForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signin">Password</Label>
                  <Input id="password-signin" type="password" {...signInForm.register('password')} className="glass !bg-white/10" />
                  {signInForm.formState.errors.password && <p className="text-red-400 text-sm">{signInForm.formState.errors.password.message}</p>}
                </div>
                <Button type="submit" disabled={isLoading} className="w-full bg-pink-500 hover:bg-pink-600">
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="sign-up">
          <Card className="glass !bg-white/5 !border-white/10 text-white">
            <CardHeader>
              <CardTitle>Create an Account</CardTitle>
              <CardDescription className="text-white/70">Start your adventure with Dasterdly.</CardDescription>
            </CardHeader>
            <CardContent>
              {googleButton}
              <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-white/20"></span>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white/5 px-2 text-white/70">Or continue with</span>
                  </div>
              </div>
              <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-signup">Email</Label>
                  <Input id="email-signup" type="email" placeholder="m@example.com" {...signUpForm.register('email')} className="glass !bg-white/10" />
                  {signUpForm.formState.errors.email && <p className="text-red-400 text-sm">{signUpForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signup">Password</Label>
                  <Input id="password-signup" type="password" {...signUpForm.register('password')} className="glass !bg-white/10" />
                  {signUpForm.formState.errors.password && <p className="text-red-400 text-sm">{signUpForm.formState.errors.password.message}</p>}
                </div>
                <Button type="submit" disabled={isLoading} className="w-full bg-pink-500 hover:bg-pink-600">
                  {isLoading ? 'Creating Account...' : 'Sign Up'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
