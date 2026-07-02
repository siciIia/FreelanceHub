import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type View = 'feed' | 'create' | 'freelancers' | 'portfolio' | 'profile' | 'help' | 'rules' | 'contacts' | 'blog';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  title: string;
  role: string;
  location: string;
}

interface AppState {
  // Navigation
  currentView: View;
  setCurrentView: (view: View) => void;

  // Modals
  selectedJobId: string | null;
  setSelectedJobId: (id: string | null) => void;
  selectedFreelancerId: string | null;
  setSelectedFreelancerId: (id: string | null) => void;
  selectedPortfolioId: string | null;
  setSelectedPortfolioId: (id: string | null) => void;

  // Filters
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;

  // Modal visibility
  showJobModal: boolean;
  setShowJobModal: (show: boolean) => void;
  showFreelancerModal: boolean;
  setShowFreelancerModal: (show: boolean) => void;
  showPortfolioModal: boolean;
  setShowPortfolioModal: (show: boolean) => void;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  showRegisterModal: boolean;
  setShowRegisterModal: (show: boolean) => void;

  // Auth
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentView: 'feed',
      setCurrentView: (view) => set({ currentView: view }),

      selectedJobId: null,
      setSelectedJobId: (id) => set({ selectedJobId: id, showJobModal: id !== null }),
      selectedFreelancerId: null,
      setSelectedFreelancerId: (id) => set({ selectedFreelancerId: id, showFreelancerModal: id !== null }),
      selectedPortfolioId: null,
      setSelectedPortfolioId: (id) => set({ selectedPortfolioId: id, showPortfolioModal: id !== null }),

      selectedCategory: 'all',
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      sortBy: 'newest',
      setSortBy: (sort) => set({ sortBy: sort }),

      showJobModal: false,
      setShowJobModal: (show) => set({ showJobModal: show }),
      showFreelancerModal: false,
      setShowFreelancerModal: (show) => set({ showFreelancerModal: show }),
      showPortfolioModal: false,
      setShowPortfolioModal: (show) => set({ showPortfolioModal: show }),
      showLoginModal: false,
      setShowLoginModal: (show) => set({ showLoginModal: show }),
      showRegisterModal: false,
      setShowRegisterModal: (show) => set({ showRegisterModal: show }),

      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
      logout: () => set({ currentUser: null }),
    }),
    {
      name: 'freelancehub-storage',
      partialize: (state) => ({ currentUser: state.currentUser }),
    }
  )
);