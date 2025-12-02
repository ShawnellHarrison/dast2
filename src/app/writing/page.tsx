
'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, File, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import { useUserStatus } from '@/hooks/use-subscription';


type NotePage = {
  id: number;
  content: string;
};

function UpgradeNotice({ title, message }: { title: string; message: string; }) {
  return (
    <div className="glass p-8 text-center max-w-md mx-auto">
      <Lock className="w-12 h-12 mx-auto text-white/50 mb-4" />
      <h3 className="text-xl font-semibold text-white/80">{title}</h3>
      <p className="text-white/60 mt-2 mb-6">
        {message}
      </p>
      <Link href="/pro">
        <Button className="bg-pink-500 hover:bg-pink-600">
          Upgrade to Pro
        </Button>
      </Link>
    </div>
  );
}


export default function WritingPage() {
  const [pages, setPages] = useState<NotePage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const { user, isUserLoading } = useUser();
  const { isPro, trialActive, isLoading: isSubscriptionLoading } = useUserStatus();

  // Load pages from localStorage on initial render
  useEffect(() => {
    try {
      const savedPages = localStorage.getItem('dasterdly-notes');
      if (savedPages) {
        const parsedPages = JSON.parse(savedPages);
        if (Array.isArray(parsedPages) && parsedPages.length > 0) {
          setPages(parsedPages);
        } else {
          // If no valid pages, start with one blank page
          setPages([{ id: Date.now(), content: '' }]);
        }
      } else {
        setPages([{ id: Date.now(), content: '' }]);
      }
    } catch (error) {
      console.error('Failed to load notes from localStorage', error);
      // Start with a blank slate if loading fails
      setPages([{ id: Date.now(), content: '' }]);
    }
  }, []);

  // Auto-save pages to localStorage whenever they change
  useEffect(() => {
    // Don't save the initial empty state right away
    if (pages.length === 0) {
      return;
    }
    // Don't save if there's only one empty page, unless it's the only page.
    if (pages.length === 1 && pages[0].content === '' && localStorage.getItem('dasterdly-notes')) {
        // This case is tricky. If there was data before and now it's one empty page, we should save.
        // But if it's the initial load, we shouldn't.
        // A simple check is to see if pages was just initialized. We'll skip saving on the very first render cycle.
    }

    try {
      localStorage.setItem('dasterdly-notes', JSON.stringify(pages));
    } catch (error) {
      console.error('Failed to save notes to localStorage', error);
    }
  }, [pages]);
  
  const handleContentChange = (content: string) => {
    const newPages = [...pages];
    newPages[activePageIndex] = { ...newPages[activePageIndex], content };
    setPages(newPages);
  };

  const addPage = () => {
    const newPage: NotePage = { id: Date.now(), content: '' };
    setPages([...pages, newPage]);
    setActivePageIndex(pages.length);
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      // Don't delete the last page, just clear it
      setPages([{ id: Date.now(), content: '' }]);
      setActivePageIndex(0);
      return;
    }
    const newPages = pages.filter((_, i) => i !== index);
    setPages(newPages);
    // Adjust active page index if necessary
    if (activePageIndex >= index) {
      setActivePageIndex(Math.max(0, activePageIndex - 1));
    }
  };
  
  const navigatePage = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
    } else if (direction === 'next' && activePageIndex < pages.length - 1) {
      setActivePageIndex(activePageIndex + 1);
    }
  };

  const activePage = pages[activePageIndex];

  if (isUserLoading || isSubscriptionLoading) {
    return (
      <main className="max-w-4xl mx-auto p-4 flex items-center justify-center h-[80vh]">
        <div className="flex items-center justify-center gap-3 text-white/80 my-4 p-4 glass">
          <span>Loading...</span>
        </div>
      </main>
    )
  }

  const hasAccess = isPro || trialActive;

  return (
    <main className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <Link href="/">
          <Button variant="ghost" className="text-white hover:bg-white/10">
            <ChevronLeft className="w-5 h-5 mr-2" /> Back to Quests
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-pink-200">Writing Mode</h1>
        <div />
      </div>

      {!hasAccess ? <UpgradeNotice 
        title="Upgrade to Pro to Use Writing Mode"
        message="Unlock your full potential with Dasterdly Pro to get access to exclusive features like this one."
      /> : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Page List */}
          <div className="md:col-span-1 glass p-4 h-fit">
            <h2 className="text-lg font-semibold text-white/90 mb-4">Pages</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  onClick={() => setActivePageIndex(index)}
                  className={`flex justify-between items-center p-3 rounded-lg cursor-pointer transition-colors ${
                    activePageIndex === index ? 'bg-white/20' : 'hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <File className="w-4 h-4 text-white/70" />
                    <span className="text-white/90">Page {index + 1}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(index);
                    }}
                    className="p-1 rounded-full hover:bg-red-500/50 text-white/60 hover:text-white"
                    aria-label={`Delete page ${index + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <Button onClick={addPage} className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Page
            </Button>
          </div>

          {/* Editor */}
          <div className="md:col-span-3">
            <div className="glass p-1">
              <Textarea
                value={activePage?.content || ''}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Start writing your thoughts..."
                className="bg-transparent text-white/90 placeholder:text-white/50 w-full h-[60vh] text-lg border-none focus-visible:ring-0 focus-visible:ring-offset-0 resize-none"
                aria-label="Note content"
              />
            </div>
            <div className="flex justify-between items-center mt-4">
              <Button onClick={() => navigatePage('prev')} disabled={activePageIndex === 0} variant="ghost" className="text-white hover:bg-white/10">
                <ChevronLeft className="w-5 h-5 mr-2" /> Previous
              </Button>
              <span className="text-white/80">Page {activePageIndex + 1} of {pages.length}</span>
              <Button onClick={() => navigatePage('next')} disabled={activePageIndex === pages.length - 1} variant="ghost" className="text-white hover:bg-white/10">
                Next <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
