
"use client";
import { useState, useEffect } from 'react';
import { Brain, FileText, ShoppingCart, Star, LogOut, LogIn } from "lucide-react";
import Link from "next/link";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from 'next/navigation';

export default function Toolbar({ onSuggest, isSuggesting }: { onSuggest: () => void; isSuggesting: boolean; }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const handleSignOut = () => {
    if (auth) {
      signOut(auth).then(() => {
        router.push('/login');
      });
    }
  };
  
  return (
    <div className="flex justify-between items-center mb-6 mt-2 animate-pulseSoft">
      <Link href="/">
        <h1 className="text-pink-200 text-2xl font-bold cursor-pointer">DASTERDLY</h1>
      </Link>

      <div className="flex gap-4">
        <button 
          onClick={onSuggest} 
          disabled={isSuggesting} 
          className="icon-bubble disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Suggest daily quests"
        >
          <Brain className={`w-7 h-7 ${isSuggesting ? 'animate-spin' : ''}`} />
        </button>
        <Link href="/shopping">
            <div className="relative icon-bubble">
                <ShoppingCart className="w-7 h-7" />
            </div>
        </Link>
        
        <Link href="/writing">
          <div className="icon-bubble">
            <FileText className="w-7 h-7" />
          </div>
        </Link>

        <Link href="/pro">
            <div className="icon-bubble bg-gradient-to-br from-yellow-400 to-orange-500">
                <Star className="w-7 h-7" />
            </div>
        </Link>
        
        {hasMounted && !isUserLoading && (
          user ? (
            <button
              onClick={handleSignOut}
              className="icon-bubble"
              aria-label="Sign out"
            >
              <LogOut className="w-7 h-7" />
            </button>
          ) : (
            <Link href="/login">
              <div className="icon-bubble">
                <LogIn className="w-7 h-7" />
              </div>
            </Link>
          )
        )}
      </div>
    </div>
  );
}
