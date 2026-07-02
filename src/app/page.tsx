'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import {
  Briefcase,
  Users,
  Image as ImageIcon,
  PlusCircle,
  Search,
  Star,
  Clock,
  MapPin,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Github,
  Twitter,
  Linkedin,
  Send,
  TrendingUp,
  Award,
  Heart,
  ExternalLink,
  Sun,
  Moon,
  ArrowUpDown,
  Loader2,
  CheckCircle2,
  LogIn,
  LogOut,
  UserPlus,
  User,
  BookOpen,
  HelpCircle,
  Shield,
  Phone,
  Mail,
  MessageSquare,
  FileText,
  Settings,
  Calendar,
} from 'lucide-react';

import { useAppStore, type View } from '@/store/app-store';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/* ------------------------------------------------------------------ */
/*  TYPES                                                              */
/* ------------------------------------------------------------------ */

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  budgetType: string;
  deadline: string;
  status: string;
  skills: string;
  createdAt: string;
  client: {
    id: string;
    name: string;
    avatar: string;
    title: string;
    location?: string;
  };
  responses?: ResponseItem[];
  _count?: { responses: number };
}

interface ResponseItem {
  id: string;
  message: string;
  price: number;
  duration: string;
  status: string;
  createdAt: string;
  freelancer: {
    id: string;
    name: string;
    avatar: string;
    title: string;
    hourlyRate?: number;
    ratingsReceived?: { score: number }[];
  };
}

interface Freelancer {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  role: string;
  title: string;
  hourlyRate: number;
  location: string;
  skills: string;
  avgRating: number;
  portfolios: PortfolioItem[];
  _count?: {
    ratingsReceived: number;
    responses: number;
  };
}

interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  projectUrl: string;
  category: string;
  technologies: string;
  createdAt: string;
  freelancer: {
    id: string;
    name: string;
    avatar: string;
    title: string;
  };
}

interface PortfolioDetail {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  projectUrl: string;
  category: string;
  technologies: string;
  createdAt: string;
  freelancer: {
    id: string;
    name: string;
    email: string;
    avatar: string;
    bio: string;
    title: string;
    hourlyRate: number;
    location: string;
  };
}

interface Rating {
  id: string;
  score: number;
  review: string;
  createdAt: string;
  rater: {
    id: string;
    name: string;
    avatar: string;
  };
}

interface FreelancerDetail {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  title: string;
  hourlyRate: number;
  location: string;
  skills: string;
  ratingsReceived: Rating[];
  portfolios: PortfolioItem[];
  _count: {
    ratingsReceived: number;
    responses: number;
    portfolios: number;
  };
}

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const formatBudget = (amount: number) => {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatHourlyRate = (rate: number) => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(rate);
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return format(d, 'd MMM yyyy', { locale: ru });
  } catch {
    return dateStr;
  }
};

const parseSkills = (skillsStr: string): string[] => {
  try {
    return JSON.parse(skillsStr);
  } catch {
    return skillsStr.split(',').map(s => s.trim()).filter(Boolean);
  }
};

const getCategoryLabel = (slug: string, categories: Category[]) => {
  const cat = categories.find(c => c.slug === slug);
  return cat ? cat.name : slug;
};

const getCategoryIcon = (slug: string, categories: Category[]) => {
  const cat = categories.find(c => c.slug === slug);
  return cat ? cat.icon : '📋';
};

const getCategoryColor = (slug: string) => {
  const colors: Record<string, string> = {
    'Веб-разработка': 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
    'Дизайн': 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    'Мобильная разработка': 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
    'Копирайтинг': 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    'Маркетинг': 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    'Анимация и видео': 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/40 dark:text-fuchsia-300',
    'AI и Machine Learning': 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
    'DevOps': 'bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-300',
  };
  return colors[slug] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
};

const roleBadgeConfig: Record<string, { label: string; className: string }> = {
  freelancer: {
    label: 'Фрилансер',
    className: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border-0',
  },
  client: {
    label: 'Заказчик',
    className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-0',
  },
  both: {
    label: 'Фрилансер и заказчик',
    className: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300 border-0',
  },
};

const Stars = ({ rating, size = 16 }: { rating: number; size?: number }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <Star
        key={i}
        size={size}
        className={i <= Math.round(rating) ? 'fill-rose-400 text-rose-400' : 'text-gray-300 dark:text-gray-600'}
      />
    ))}
    <span className="ml-1 text-sm font-medium text-muted-foreground">
      {rating.toFixed(1)}
    </span>
  </div>
);

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.2 } },
};

/* ------------------------------------------------------------------ */
/*  ANIMATED NUMBER HOOK                                               */
/* ------------------------------------------------------------------ */

function useAnimatedNumber(target: number, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let current = 0;
    const step = 16;
    const steps = duration / step;
    const increment = target / steps;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.round(current));
    }, step);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

/* ------------------------------------------------------------------ */
/*  SKELETON LOADERS                                                    */
/* ------------------------------------------------------------------ */

function JobCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 mb-2">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-5 w-40 mb-1" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <Skeleton className="h-6 w-3/4" />
      </CardHeader>
      <CardContent className="pb-3">
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6 mb-2" />
        <Skeleton className="h-4 w-2/3 mb-4" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </CardContent>
      <CardFooter className="pt-3 border-t">
        <div className="flex justify-between w-full">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-20" />
        </div>
      </CardFooter>
    </Card>
  );
}

function FreelancerCardSkeleton() {
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <CardContent className="p-6 flex-1">
        <div className="flex flex-col items-center text-center h-full">
          <Skeleton className="h-20 w-20 rounded-full mb-3" />
          <Skeleton className="h-5 w-36 mb-1" />
          <Skeleton className="h-4 w-28 mb-2" />
          <Skeleton className="h-4 w-20 mb-3" />
          <Skeleton className="h-5 w-24 mb-4" />
          <div className="flex gap-2 flex-wrap justify-center mt-auto pt-4 border-t w-full">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-14 rounded-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PortfolioCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="w-full h-48" />
      <CardContent className="p-4">
        <Skeleton className="h-5 w-3/4 mb-2" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  HEADER                                                             */
/* ------------------------------------------------------------------ */

function Header() {
  const { currentView, setCurrentView, currentUser, logout, setShowRegisterModal } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: View) => {
    if (view === 'create' && !currentUser) {
      setShowRegisterModal(true);
      setMobileOpen(false);
      return;
    }
    setCurrentView(view);
    setMobileOpen(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  };

  // Compute nav items based on role — hide "Разместить заказ" for guests and pure freelancers
  const navItems: { label: string; view: View; icon: React.ReactNode }[] = (() => {
    const all = [
      { label: 'Лента заказов', view: 'feed' as View, icon: <Briefcase size={18} /> },
      { label: 'Исполнители', view: 'freelancers' as View, icon: <Users size={18} /> },
      { label: 'Портфолио', view: 'portfolio' as View, icon: <ImageIcon size={18} /> },
      { label: 'Разместить заказ', view: 'create' as View, icon: <PlusCircle size={18} /> },
    ];
    if (!currentUser || currentUser.role === 'freelancer') {
      return all.filter(item => item.view !== 'create');
    }
    return all;
  })();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => handleNav('feed')}
            className="flex items-center gap-2 font-bold text-xl hover:opacity-80 transition-opacity"
          >
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase size={20} className="text-primary-foreground" />
            </div>
            <span className="hidden sm:inline bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
              FreelanceHub
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentView === item.view
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right side — flex items-center gap-1, hamburger always last */}
          <div className="flex items-center gap-1">
            {/* Auth buttons or user menu */}
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 h-9 px-3">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                      <AvatarFallback className="text-xs bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                        {currentUser.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-sm font-medium max-w-[120px] truncate">
                      {currentUser.name}
                    </span>
                    <ChevronDown size={14} className="text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => handleNav('profile')}>
                    <User size={16} className="mr-2" />
                    Профиль
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      logout();
                      toast.info('Вы вышли из аккаунта');
                    }}
                    className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                  >
                    <LogOut size={16} className="mr-2" />
                    Выйти
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                  size="sm"
                  className="h-9 px-3"
                  onClick={() => setShowRegisterModal(true)}
                >
                  <LogIn size={16} className="mr-1.5" />
                  Войти
                </Button>
            )}

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="h-9 w-9"
                  >
                    <Sun size={18} className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon size={18} className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Сменить тему</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Сменить тему</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Mobile hamburger — always last */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
                  <Menu size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="flex items-center gap-2 mb-6">
                  <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                    <Briefcase size={16} className="text-primary-foreground" />
                  </div>
                  FreelanceHub
                </SheetTitle>
                <nav className="flex flex-col gap-1">
                  {navItems.map(item => (
                    <button
                      key={item.view}
                      onClick={() => handleNav(item.view)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === item.view
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </nav>
                <Separator className="my-4" />
                {/* Mobile auth */}
                {currentUser ? (
                  <div className="space-y-1">
                    <button
                      onClick={() => handleNav('profile')}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all text-muted-foreground hover:text-foreground hover:bg-muted w-full"
                    >
                      <User size={18} />
                      Профиль
                    </button>
                    <div className="flex items-center gap-3 px-4 py-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                        <AvatarFallback className="text-xs">{currentUser.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{currentUser.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-red-600 dark:text-red-400"
                        onClick={() => {
                          logout();
                          toast.info('Вы вышли из аккаунта');
                        }}
                      >
                        <LogOut size={16} />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 px-4">
                    <Button onClick={() => { setShowRegisterModal(true); setMobileOpen(false); }}>
                      <LogIn size={16} className="mr-2" />
                      Войти
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  AUTH DIALOG (Register only, with login link)                       */
/* ------------------------------------------------------------------ */

function AuthDialog() {
  const { showRegisterModal, setShowRegisterModal, setCurrentUser } = useAppStore();
  const [mode, setMode] = useState<'register' | 'login'>('login');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('freelancer');
  const [regTitle, setRegTitle] = useState('');
  const [regLocation, setRegLocation] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const queryClient = useQueryClient();

  const resetAll = () => {
    setRegName(''); setRegEmail(''); setRegPassword(''); setRegRole('freelancer'); setRegTitle(''); setRegLocation('');
    setLoginEmail(''); setLoginPassword('');
    setMode('login');
  };

  const registerMutation = useMutation({
    mutationFn: (body: { name: string; email: string; password: string; role: string; title: string; location: string }) =>
      fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.user) {
        setCurrentUser(data.user);
        setShowRegisterModal(false);
        resetAll();
        queryClient.invalidateQueries({ queryKey: ['stats'] });
        queryClient.invalidateQueries({ queryKey: ['freelancers'] });
        toast.success('Регистрация успешна!');
      } else {
        toast.error(data.error || 'Ошибка регистрации');
      }
    },
    onError: () => toast.error('Ошибка при регистрации'),
  });

  const loginMutation = useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.user) {
        setCurrentUser(data.user);
        setShowRegisterModal(false);
        resetAll();
        queryClient.invalidateQueries({ queryKey: ['stats'] });
        toast.success(`Добро пожаловать, ${data.user.name}!`);
      } else {
        toast.error(data.error || 'Ошибка входа');
      }
    },
    onError: () => toast.error('Ошибка при входе'),
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) return;
    registerMutation.mutate({ name: regName, email: regEmail, password: regPassword, role: regRole, title: regTitle, location: regLocation });
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) return;
    loginMutation.mutate({ email: loginEmail, password: loginPassword });
  };

  const isPending = registerMutation.isPending || loginMutation.isPending;

  return (
    <Dialog open={showRegisterModal} onOpenChange={(open) => { if (!open) resetAll(); setShowRegisterModal(open); }}>
      <DialogContent className="sm:max-w-[440px] flex flex-col max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-0">
          <DialogTitle className="text-xl font-bold">
            {mode === 'register' ? 'Регистрация' : 'Вход в аккаунт'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {mode === 'register' ? 'Создайте аккаунт, чтобы начать работу' : 'Введите свои данные для входа'}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto min-h-0 px-6 pt-4">
          {mode === 'login' ? (
            <form id="auth-form" onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Электронная почта</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="login-password">Пароль</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="Введите пароль"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  required
                />
              </div>
            </form>
          ) : (
            <form id="auth-form" onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Имя *</Label>
                <Input
                  id="reg-name"
                  placeholder="Ваше имя"
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Электронная почта *</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="you@example.com"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Пароль *</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="Придумайте пароль"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Роль</Label>
                  <Select value={regRole} onValueChange={setRegRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="freelancer">Фрилансер</SelectItem>
                      <SelectItem value="client">Заказчик</SelectItem>
                      <SelectItem value="both">Обе роли</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-location">Город</Label>
                  <Input
                    id="reg-location"
                    placeholder="Москва"
                    value={regLocation}
                    onChange={e => setRegLocation(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-title">Специализация</Label>
                <Input
                  id="reg-title"
                  placeholder="Например: Веб-разработчик"
                  value={regTitle}
                  onChange={e => setRegTitle(e.target.value)}
                />
              </div>
            </form>
          )}
        </div>

        {/* Fixed bottom: submit button + auth switch link */}
        <div className="shrink-0 px-6 pt-4 pb-6 border-t bg-background">
          <Button
            type="submit"
            form="auth-form"
            disabled={isPending}
            className="w-full"
          >
            {isPending ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn size={16} className="mr-2" />
            ) : (
              <UserPlus size={16} className="mr-2" />
            )}
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </Button>
          {mode === 'register' ? (
            <p className="text-center text-sm text-muted-foreground mt-3">
              Уже есть аккаунт?{' '}
              <button type="button" onClick={() => setMode('login')} className="text-primary font-medium hover:underline">
                Войти
              </button>
            </p>
          ) : (
            <p className="text-center text-sm text-muted-foreground mt-3">
              Нет аккаунта?{' '}
              <button type="button" onClick={() => setMode('register')} className="text-primary font-medium hover:underline">
                Зарегистрироваться
              </button>
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO SECTION                                                       */
/* ------------------------------------------------------------------ */

function HeroSection() {
  const { setCurrentView, currentUser, setShowRegisterModal } = useAppStore();

  const { data: statsData } = useQuery({
    queryKey: ['stats'],
    queryFn: () => fetch('/api/stats').then(r => r.json()),
  });

  const stats = statsData || { freelancers: 0, jobs: 0, portfolios: 0 };

  const animFreelancers = useAnimatedNumber(stats.freelancers, 1200);
  const animJobs = useAnimatedNumber(stats.jobs, 1200);
  const animPortfolios = useAnimatedNumber(stats.portfolios, 1200);

  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="/images/hero.png"
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-rose-900/90 via-rose-800/85 to-pink-800/90" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl"
        >
          <Badge className="mb-4 bg-white/20 text-white border-white/30 backdrop-blur-sm hover:bg-white/30">
            🚀 Платформа #1 для фрилансеров в России
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
            Найдите лучших фрилансеров{' '}
            <span className="text-rose-300">или работу мечты</span>
          </h1>
          <p className="text-lg sm:text-xl text-rose-100/90 mb-8 max-w-2xl">
            Тысячи проверенных специалистов готовы взяться за ваш проект.
            Размещайте заказы, получайте отклики и выбирайте лучшего исполнителя.
          </p>

          <div className="flex flex-wrap gap-4 mb-12">
            <Button
              size="lg"
              onClick={() => {
                setCurrentView('freelancers');
                requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
              }}
              className="bg-white text-rose-800 hover:bg-white/90 font-semibold shadow-lg shadow-black/10 px-8"
            >
              <Search size={18} className="mr-2" />
              Найти исполнителя
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                if (!currentUser) { setShowRegisterModal(true); return; }
                setCurrentView('create');
                requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
              }}
              className="border-white/40 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm px-8"
            >
              <PlusCircle size={18} className="mr-2" />
              Разместить заказ
            </Button>
          </div>

          {/* Stats — real data from API */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-wrap gap-8 sm:gap-12"
          >
            {[
              { label: 'Фрилансеров', value: animFreelancers, icon: <Users size={20} /> },
              { label: 'Активных заказов', value: animJobs, icon: <Briefcase size={20} /> },
              { label: 'Работ в портфолио', value: animPortfolios, icon: <ImageIcon size={20} /> },
            ].map(stat => (
              <div key={stat.label} className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-white">
                  {stat.icon}
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    {stat.value.toLocaleString('ru-RU')}
                  </div>
                  <div className="text-sm text-rose-200/80">{stat.label}</div>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  JOB CARD                                                           */
/* ------------------------------------------------------------------ */

function JobCard({ job, categories }: { job: Job; categories: Category[] }) {
  const { setSelectedJobId } = useAppStore();
  const skills = parseSkills(job.skills);

  const deadlineLabel = job.deadline ? `до ${formatDate(job.deadline)}` : '';

  return (
    <motion.div variants={itemVariants} whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className="h-full">
      <Card
        className="cursor-pointer overflow-hidden hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-300 border-border/50 group h-full flex flex-col"
        onClick={() => setSelectedJobId(job.id)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarImage src={job.client.avatar} alt={job.client.name} />
                <AvatarFallback className="bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                  {job.client.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground truncate">
                  {job.client.name}
                </p>
                <p className="text-xs text-muted-foreground/70 truncate">{job.client.title}</p>
              </div>
            </div>
            <Badge className={getCategoryColor(job.category) + ' shrink-0'}>
              {getCategoryIcon(job.category, categories)} {getCategoryLabel(job.category, categories)}
            </Badge>
          </div>
          <h3 className="text-lg font-semibold mt-3 group-hover:text-primary transition-colors line-clamp-2">
            {job.title}
          </h3>
        </CardHeader>
        <CardContent className="pb-3 flex-1">
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
            {job.description}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map(skill => (
              <Badge key={skill} variant="secondary" className="text-xs font-normal">
                {skill}
              </Badge>
            ))}
            {skills.length > 4 && (
              <Badge variant="secondary" className="text-xs font-normal">
                +{skills.length - 4}
              </Badge>
            )}
          </div>
        </CardContent>
        <CardFooter className="pt-3 border-t bg-muted/30 mt-auto">
          <div className="flex items-center justify-between w-full text-sm">
            <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold">
              <span className="text-sm font-extrabold">₽</span>
              {formatBudget(job.budget)}
              {job.budgetType === 'hourly' && <span className="text-muted-foreground font-normal">/ч</span>}
            </div>
            <div className="flex items-center gap-4 text-muted-foreground">
              {deadlineLabel && (
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {deadlineLabel}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Send size={14} />
                {job._count?.responses || job.responses?.length || 0} откликов
              </span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  JOB FEED VIEW                                                      */
/* ------------------------------------------------------------------ */

function JobFeedView() {
  const { selectedCategory, setSelectedCategory, sortBy, setSortBy } = useAppStore();
  const [localSearch, setLocalSearch] = useState('');
  const [searchActive, setSearchActive] = useState(false);

  const { data: categoriesData } = useQuery<{ categories: Category[] }>({
    queryKey: ['categories'],
    queryFn: () => fetch('/api/categories').then(r => r.json()),
  });

  const categories = categoriesData?.categories || [];

  const debouncedSearch = localSearch;

  const { data: jobsData, isLoading: jobsLoading } = useQuery<{ jobs: Job[] }>({
    queryKey: ['jobs', selectedCategory, sortBy, debouncedSearch],
    queryFn: () => {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      if (sortBy && sortBy !== 'newest') params.set('sort', sortBy);
      if (debouncedSearch) params.set('search', debouncedSearch);
      return fetch(`/api/jobs?${params.toString()}`).then(r => r.json());
    },
  });

  const jobs = jobsData?.jobs || [];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      id="feed-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      {/* Search & Filter bar */}
      <div className="mb-8 space-y-4">
        {/* Search input */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-bold">
            Лента заказов
            {jobs.length > 0 && (
              <span className="ml-2 text-base font-normal text-muted-foreground">
                ({jobs.length})
              </span>
            )}
          </h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={16} className={cn("absolute left-3 text-muted-foreground transition-colors", searchActive && "text-primary")} />
              <Input
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                onFocus={() => setSearchActive(true)}
                onBlur={() => { if (!localSearch) setSearchActive(false); }}
                placeholder="Поиск заказов..."
                className={cn("pl-9 w-48 lg:w-72 h-9 transition-all", searchActive && "w-64 lg:w-96 ring-1 ring-primary/30")}
              />
              {localSearch && (
                <button
                  onClick={() => setLocalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <ArrowUpDown size={16} className="mr-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Новые</SelectItem>
                <SelectItem value="budget_asc">Бюджет ↑</SelectItem>
                <SelectItem value="budget_desc">Бюджет ↓</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category filters */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            <Button
              size="sm"
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('all')}
              className="shrink-0"
            >
              Все
            </Button>
            {categories.map(cat => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategory === cat.name ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat.name)}
                className="shrink-0"
              >
                {cat.icon} {cat.name}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Job Grid */}
      {jobsLoading ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div key={i} variants={itemVariants}>
              <JobCardSkeleton />
            </motion.div>
          ))}
        </motion.div>
      ) : jobs.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Briefcase size={48} className="mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-semibold text-muted-foreground mb-2">
            Заказы не найдены
          </h3>
          <p className="text-muted-foreground">
            Попробуйте изменить фильтры или поисковый запрос
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {jobs.map(job => (
            <JobCard key={job.id} job={job} categories={categories} />
          ))}
        </motion.div>
      )}
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  JOB DETAIL DIALOG                                                  */
/* ------------------------------------------------------------------ */

function JobDetailDialog() {
  const { selectedJobId, setSelectedJobId, showJobModal, setShowJobModal, currentUser, setShowRegisterModal } = useAppStore();
  const [responseMsg, setResponseMsg] = useState('');
  const [responsePrice, setResponsePrice] = useState('');
  const [responseDuration, setResponseDuration] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ job: Job }>({
    queryKey: ['job', selectedJobId],
    queryFn: () => fetch(`/api/jobs/${selectedJobId}`).then(r => r.json()),
    enabled: !!selectedJobId,
  });

  const responseMutation = useMutation({
    mutationFn: async (body: { message: string; price: number; duration: string; freelancerId: string }) => {
      return fetch(`/api/jobs/${selectedJobId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(r => r.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', selectedJobId] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setResponseMsg('');
      setResponsePrice('');
      setResponseDuration('');
      toast.success('Отклик успешно отправлен!');
    },
    onError: () => {
      toast.error('Ошибка при отправке отклика');
    },
  });

  const handleSubmitResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!responseMsg.trim() || !currentUser) return;
    responseMutation.mutate({
      message: responseMsg,
      price: Number(responsePrice) || 0,
      duration: responseDuration,
      freelancerId: currentUser.id,
    });
  };

  const job = data?.job;
  const skills = job ? parseSkills(job.skills) : [];
  const responses = job?.responses || [];

  // Role-based response form visibility
  const canRespond = currentUser && (currentUser.role === 'freelancer' || currentUser.role === 'both');

  return (
    <Dialog open={showJobModal} onOpenChange={(open) => { setShowJobModal(open); if (!open) setSelectedJobId(null); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {isLoading ? 'Загрузка...' : job ? job.title : 'Детали заказа'}
          </DialogTitle>
          {!isLoading && job && (
            <DialogDescription className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>Опубликовано {formatDate(job.createdAt)}</span>
            </DialogDescription>
          )}
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : job ? (
          <>
            {/* Category badge */}
            <Badge className={getCategoryColor(job.category)}>
              {getCategoryLabel(job.category, [])}
            </Badge>

            {/* Client info */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
              <Avatar className="h-12 w-12">
                <AvatarImage src={job.client.avatar} />
                <AvatarFallback className="bg-rose-100 text-rose-700">
                  {job.client.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{job.client.name}</p>
                <p className="text-sm text-muted-foreground">{job.client.title}</p>
                {job.client.location && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin size={12} /> {job.client.location}
                  </p>
                )}
              </div>
            </div>

            {/* Budget & deadline */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/50">
                <span className="text-rose-600 dark:text-rose-400 mb-1 text-lg font-medium">₽</span>
                <p className="text-xs text-muted-foreground">Бюджет</p>
                <p className="text-lg font-bold text-rose-700 dark:text-rose-300">
                  {formatBudget(job.budget)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-muted/50 border">
                <Clock size={18} className="text-muted-foreground mb-1" />
                <p className="text-xs text-muted-foreground">Срок</p>
                <p className="text-lg font-bold">
                  {job.deadline ? formatDate(job.deadline) : 'Не указан'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-muted/50 border col-span-2 sm:col-span-1">
                <Send size={18} className="text-muted-foreground mb-1" />
                <p className="text-xs text-muted-foreground">Отклики</p>
                <p className="text-lg font-bold">{responses.length}</p>
              </div>
            </div>

            {/* Skills */}
            <div>
              <h4 className="text-sm font-semibold mb-2">Навыки</h4>
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <Badge key={skill} variant="secondary">{skill}</Badge>
                ))}
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h4 className="text-sm font-semibold mb-2">Описание</h4>
              <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {job.description}
              </div>
            </div>

            <Separator />

            {/* Responses */}
            <div>
              <h4 className="text-sm font-semibold mb-3">
                Отклики ({responses.length})
              </h4>
              {responses.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6 bg-muted/30 rounded-xl">
                  Пока нет откликов. Будьте первым!
                </p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                  {responses.map((r: ResponseItem) => {
                    const avgR = r.freelancer.ratingsReceived?.length
                      ? r.freelancer.ratingsReceived.reduce((s, rt) => s + rt.score, 0) / r.freelancer.ratingsReceived.length
                      : 0;
                    return (
                      <Card key={r.id} className="border-border/50">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Avatar className="h-10 w-10 shrink-0">
                              <AvatarImage src={r.freelancer.avatar} />
                              <AvatarFallback>{r.freelancer.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <p className="font-semibold text-sm">{r.freelancer.name}</p>
                                  <p className="text-xs text-muted-foreground">{r.freelancer.title}</p>
                                </div>
                                {avgR > 0 && <Stars rating={avgR} size={14} />}
                              </div>
                              <p className="text-sm text-muted-foreground mt-2">{r.message}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                {r.price > 0 && (
                                  <span className="text-rose-600 dark:text-rose-400 font-medium">
                                    {formatBudget(r.price)}
                                  </span>
                                )}
                                {r.duration && (
                                  <span className="flex items-center gap-1">
                                    <Clock size={12} /> {r.duration}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Response form — role-based */}
            <Separator />
            <div>
              <h4 className="text-sm font-semibold mb-3">Отправить отклик</h4>
              {!currentUser ? (
                <div className="text-center py-6 bg-muted/30 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-3">
                    Войдите в аккаунт, чтобы отправить отклик
                  </p>
                  <Button onClick={() => setShowRegisterModal(true)}>
                    <LogIn size={16} className="mr-2" />
                    Войти / Зарегистрироваться
                  </Button>
                </div>
              ) : currentUser.role === 'client' ? (
                <div className="text-center py-6 bg-muted/30 rounded-xl">
                  <p className="text-sm text-muted-foreground">
                    Только исполнители могут отправлять отклики
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitResponse} className="space-y-3">
                  <Textarea
                    placeholder="Опишите, почему вы подходите для этого проекта..."
                    value={responseMsg}
                    onChange={e => setResponseMsg(e.target.value)}
                    rows={3}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Цена (₽)</Label>
                      <Input
                        type="number"
                        placeholder="100000"
                        value={responsePrice}
                        onChange={e => setResponsePrice(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Срок выполнения</Label>
                      <Input
                        placeholder="2 недели"
                        value={responseDuration}
                        onChange={e => setResponseDuration(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={responseMutation.isPending || !responseMsg.trim()} className="w-full">
                    {responseMutation.isPending ? (
                      <Loader2 size={16} className="mr-2 animate-spin" />
                    ) : (
                      <Send size={16} className="mr-2" />
                    )}
                    Отправить отклик
                  </Button>
                </form>
              )}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  CREATE JOB VIEW                                                    */
/* ------------------------------------------------------------------ */

function CreateJobView() {
  const { setCurrentView, currentUser, setShowRegisterModal } = useAppStore();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [budgetType, setBudgetType] = useState('fixed');
  const [deadline, setDeadline] = useState('');
  const [skillsInput, setSkillsInput] = useState('');

  const { data: categoriesData } = useQuery<{ categories: Category[] }>({
    queryKey: ['categories'],
    queryFn: () => fetch('/api/categories').then(r => r.json()),
  });

  // Fetch a fallback client ID only when no user is logged in
  const { data: fallbackData } = useQuery<{ users: { id: string; role: string }[] }>({
    queryKey: ['clients-for-creation'],
    queryFn: () => fetch('/api/jobs?limit=1').then(r => r.json()).then(data => {
      if (data.jobs && data.jobs.length > 0 && data.jobs[0].client) {
        return { users: [{ id: data.jobs[0].client.id, role: 'client' }] };
      }
      return { users: [{ id: 'cl_placeholder', role: 'client' }] };
    }),
    staleTime: Infinity,
    enabled: !currentUser,
  });

  const clientId = currentUser?.id || fallbackData?.users?.[0]?.id || '';

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(r => {
        if (!r.ok) return r.json().then(err => { throw new Error(err.error || 'Ошибка'); });
        return r.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      setTitle(''); setDescription(''); setCategory(''); setBudget('');
      setBudgetType('fixed'); setDeadline(''); setSkillsInput('');
      toast.success('Заказ успешно создан!');
      setCurrentView('feed');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Ошибка при создании заказа');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
    createMutation.mutate({
      title,
      description,
      category,
      budget: Number(budget) || 0,
      budgetType,
      deadline,
      skills,
      clientId,
    });
  };

  if (!currentUser) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <Briefcase size={64} className="mx-auto text-muted-foreground/30 mb-6" />
        <h2 className="text-2xl font-bold mb-3">Размещение заказа</h2>
        <p className="text-muted-foreground mb-6">
          Войдите или зарегистрируйтесь, чтобы разместить заказ
        </p>
        <Button onClick={() => setShowRegisterModal(true)}>
          <UserPlus size={16} className="mr-2" />
          Войти / Зарегистрироваться
        </Button>
      </section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Разместить заказ</h2>
        <p className="text-muted-foreground">
          Заполните форму, чтобы найти подходящего фрилансера
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Название заказа *</Label>
              <Input
                id="title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Например: Разработка мобильного приложения"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Описание *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Подробно опишите проект, требования и ожидаемый результат..."
                rows={6}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Категория</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите категорию" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categoriesData?.categories || []).map(cat => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.icon} {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Тип бюджета</Label>
                <Select value={budgetType} onValueChange={setBudgetType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Фиксированная цена</SelectItem>
                    <SelectItem value="hourly">Почасовая оплата</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Бюджет (₽)</Label>
                <Input
                  id="budget"
                  type="number"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                  placeholder="100000"
                  min={0}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Срок выполнения</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Навыки (через запятую)</Label>
              <Input
                id="skills"
                value={skillsInput}
                onChange={e => setSkillsInput(e.target.value)}
                placeholder="React, TypeScript, Node.js"
              />
              <p className="text-xs text-muted-foreground">
                Введите навыки через запятую
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createMutation.isPending} className="flex-1 sm:flex-none">
                {createMutation.isPending ? (
                  <Loader2 size={16} className="mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 size={16} className="mr-2" />
                )}
                Опубликовать заказ
              </Button>
              <Button type="button" variant="outline" onClick={() => setCurrentView('feed')}>
                Отмена
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  FREELANCER CARD                                                    */
/* ------------------------------------------------------------------ */

function FreelancerCard({ freelancer }: { freelancer: Freelancer }) {
  const { setSelectedFreelancerId } = useAppStore();
  const skills = parseSkills(freelancer.skills);

  return (
    <motion.div variants={itemVariants} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card
        className="cursor-pointer overflow-hidden hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-300 border-border/50 group h-full flex flex-col"
        onClick={() => setSelectedFreelancerId(freelancer.id)}
      >
        <CardContent className="p-6 flex-1">
          <div className="flex flex-col items-center text-center h-full">
            <Avatar className="h-20 w-20 mb-3 ring-4 ring-primary/10">
              <AvatarImage src={freelancer.avatar} alt={freelancer.name} />
              <AvatarFallback className="text-lg bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                {freelancer.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
              {freelancer.name}
            </h3>
            <p className="text-sm text-muted-foreground mb-1">{freelancer.title}</p>
            {freelancer.location && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                <MapPin size={12} /> {freelancer.location}
              </p>
            )}

            {freelancer.avgRating > 0 && (
              <div className="mb-3">
                <Stars rating={freelancer.avgRating} size={14} />
              </div>
            )}

            <div className="text-rose-600 dark:text-rose-400 font-bold text-lg mb-3">
              {formatHourlyRate(freelancer.hourlyRate)}/ч
            </div>

            <div className="flex flex-wrap gap-1.5 justify-center max-h-24 overflow-hidden">
              {skills.slice(0, 5).map(skill => (
                <Badge key={skill} variant="secondary" className="text-xs font-normal">
                  {skill}
                </Badge>
              ))}
              {skills.length > 5 && (
                <Badge variant="secondary" className="text-xs font-normal">
                  +{skills.length - 5}
                </Badge>
              )}
            </div>

            {freelancer._count && (
              <div className="flex items-center gap-4 mt-auto pt-4 border-t w-full text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star size={14} className="text-rose-400" />
                  {freelancer._count.ratingsReceived} отзывов
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase size={14} />
                  {freelancer._count.responses} проектов
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  FREELANCERS VIEW                                                   */
/* ------------------------------------------------------------------ */

function FreelancersView() {
  const { data: freelancersData, isLoading } = useQuery<{ freelancers: Freelancer[] }>({
    queryKey: ['freelancers'],
    queryFn: () => fetch('/api/freelancers').then(r => r.json()),
  });

  const freelancers = freelancersData?.freelancers || [];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold">
          Исполнители
          {freelancers.length > 0 && (
            <span className="ml-2 text-base font-normal text-muted-foreground">
              ({freelancers.length})
            </span>
          )}
        </h2>
        <p className="text-muted-foreground mt-1">
          Лучшие фрилансеры на нашей платформе
        </p>
      </div>

      {isLoading ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          style={{ gridAutoRows: '1fr' }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div key={i} variants={itemVariants}>
              <FreelancerCardSkeleton />
            </motion.div>
          ))}
        </motion.div>
      ) : freelancers.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <Users size={48} className="mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-semibold text-muted-foreground mb-2">Исполнители не найдены</h3>
          <p className="text-muted-foreground">Попробуйте изменить поисковый запрос</p>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          style={{ gridAutoRows: '1fr' }}
        >
          {freelancers.map(f => (
            <FreelancerCard key={f.id} freelancer={f} />
          ))}
        </motion.div>
      )}
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  FREELANCER DETAIL DIALOG                                           */
/* ------------------------------------------------------------------ */

function FreelancerDetailDialog() {
  const { selectedFreelancerId, setSelectedFreelancerId, showFreelancerModal, setShowFreelancerModal } = useAppStore();

  const { data, isLoading } = useQuery<{ freelancer: FreelancerDetail; avgRating: number }>({
    queryKey: ['freelancer', selectedFreelancerId],
    queryFn: () => fetch(`/api/freelancers/${selectedFreelancerId}`).then(r => r.json()),
    enabled: !!selectedFreelancerId,
  });

  const freelancer = data?.freelancer;
  const avgRating = data?.avgRating || 0;
  const skills = freelancer ? parseSkills(freelancer.skills) : [];
  const ratings = freelancer?.ratingsReceived || [];
  const portfolios = freelancer?.portfolios || [];

  return (
    <Dialog
      open={showFreelancerModal}
      onOpenChange={(open) => { setShowFreelancerModal(open); if (!open) setSelectedFreelancerId(null); }}
    >
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {isLoading ? 'Загрузка...' : freelancer ? `${freelancer.name} — ${freelancer.title}` : 'Профиль фрилансера'}
          </DialogTitle>
          <DialogDescription className="sr-only">Профиль фрилансера</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div>
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
          </div>
        ) : freelancer ? (
          <>
            {/* Profile header */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-6 border-b">
              <Avatar className="h-24 w-24 ring-4 ring-primary/10">
                <AvatarImage src={freelancer.avatar} />
                <AvatarFallback className="text-2xl bg-rose-100 text-rose-700">
                  {freelancer.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-left flex-1">
                <h2 className="text-xl font-bold">{freelancer.name}</h2>
                <p className="text-muted-foreground">{freelancer.title}</p>
                {freelancer.location && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1 justify-center sm:justify-start mt-1">
                    <MapPin size={14} /> {freelancer.location}
                  </p>
                )}
                {avgRating > 0 && (
                  <div className="mt-2">
                    <Stars rating={avgRating} size={16} />
                  </div>
                )}
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                  {formatHourlyRate(freelancer.hourlyRate)}
                </p>
                <p className="text-xs text-muted-foreground">в час</p>
              </div>
            </div>

            {/* Bio */}
            {freelancer.bio && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-2">О себе</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{freelancer.bio}</p>
              </div>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-2">Навыки</h4>
                <div className="flex flex-wrap gap-2">
                  {skills.map(skill => (
                    <Badge key={skill} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 rounded-xl bg-muted/50">
                <p className="text-2xl font-bold">{freelancer._count?.ratingsReceived || ratings.length}</p>
                <p className="text-xs text-muted-foreground">Отзывов</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted/50">
                <p className="text-2xl font-bold">{freelancer._count?.responses || 0}</p>
                <p className="text-xs text-muted-foreground">Проектов</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted/50">
                <p className="text-2xl font-bold">{freelancer._count?.portfolios || portfolios.length}</p>
                <p className="text-xs text-muted-foreground">В портфолио</p>
              </div>
            </div>

            {/* Portfolio */}
            {portfolios.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-3">Портфолио</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {portfolios.map(p => (
                    <Card key={p.id} className="overflow-hidden group/card">
                      {p.imageUrl && (
                        <div className="aspect-video overflow-hidden bg-muted">
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-2.5">
                        <p className="text-sm font-medium line-clamp-1">{p.title}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Reviews */}
            <div>
              <h4 className="text-sm font-semibold mb-3">
                Отзывы ({ratings.length})
              </h4>
              {ratings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4 bg-muted/30 rounded-xl">
                  Пока нет отзывов
                </p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {ratings.map((r: Rating) => (
                    <Card key={r.id} className="border-border/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={r.rater.avatar} />
                            <AvatarFallback>{r.rater.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{r.rater.name}</p>
                            <div className="flex items-center gap-2">
                              <Stars rating={r.score} size={12} />
                              <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        {r.review && (
                          <p className="text-sm text-muted-foreground">{r.review}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  PORTFOLIO CARD                                                     */
/* ------------------------------------------------------------------ */

function PortfolioCard({ portfolio }: { portfolio: PortfolioItem }) {
  const { setSelectedPortfolioId } = useAppStore();
  const techs = parseSkills(portfolio.technologies);

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="break-inside-avoid"
    >
      <Card
        className="overflow-hidden hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-300 border-border/50 group cursor-pointer"
        onClick={() => setSelectedPortfolioId(portfolio.id)}
      >
        {portfolio.imageUrl ? (
          <div className="aspect-[4/3] sm:aspect-[3/2] overflow-hidden bg-muted">
            <img
              src={portfolio.imageUrl}
              alt={portfolio.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : (
          <div className="aspect-[4/3] sm:aspect-[3/2] bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30 flex items-center justify-center">
            <ImageIcon size={48} className="text-muted-foreground/30" />
          </div>
        )}
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">
            {portfolio.title}
          </h3>
          {portfolio.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {portfolio.description}
            </p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {techs.slice(0, 4).map(t => (
              <Badge key={t} variant="secondary" className="text-xs font-normal">
                {t}
              </Badge>
            ))}
            {techs.length > 4 && (
              <Badge variant="secondary" className="text-xs font-normal">
                +{techs.length - 4}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t">
            <Avatar className="h-6 w-6">
              <AvatarImage src={portfolio.freelancer.avatar} />
              <AvatarFallback className="text-xs">{portfolio.freelancer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{portfolio.freelancer.name}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  PORTFOLIO DETAIL DIALOG                                             */
/* ------------------------------------------------------------------ */

function PortfolioDetailDialog() {
  const { selectedPortfolioId, setSelectedPortfolioId, showPortfolioModal, setShowPortfolioModal, setSelectedFreelancerId } = useAppStore();

  const { data, isLoading } = useQuery<{ portfolio: PortfolioDetail; avgRating: number }>({
    queryKey: ['portfolio-detail', selectedPortfolioId],
    queryFn: () => fetch(`/api/portfolios/${selectedPortfolioId}`).then(r => r.json()),
    enabled: !!selectedPortfolioId,
  });

  const portfolio = data?.portfolio;
  const avgRating = data?.avgRating || 0;
  const techs = portfolio ? parseSkills(portfolio.technologies) : [];

  const handleFreelancerClick = () => {
    if (portfolio?.freelancer?.id) {
      setShowPortfolioModal(false);
      setSelectedPortfolioId(null);
      setSelectedFreelancerId(portfolio.freelancer.id);
    }
  };

  return (
    <Dialog open={showPortfolioModal} onOpenChange={(open) => { setShowPortfolioModal(open); if (!open) setSelectedPortfolioId(null); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {isLoading ? 'Загрузка...' : portfolio ? portfolio.title : 'Детали проекта'}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {portfolio ? 'Проект из портфолио' : 'Загрузка данных...'}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : portfolio ? (
          <>
            {/* Large image */}
            {portfolio.imageUrl ? (
              <div className="rounded-xl overflow-hidden bg-muted">
                <img
                  src={portfolio.imageUrl}
                  alt={portfolio.title}
                  className="w-full max-h-[400px] object-cover"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30 h-64 flex items-center justify-center">
                <ImageIcon size={64} className="text-muted-foreground/30" />
              </div>
            )}

            {/* Category & technologies */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">Категория:</span>
                <Badge className={getCategoryColor(portfolio.category)}>
                  {portfolio.category}
                </Badge>
              </div>
              {techs.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold shrink-0">Технологии:</span>
                  {techs.map(t => (
                    <Badge key={t} variant="secondary">{t}</Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            {portfolio.description && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Описание проекта</h4>
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {portfolio.description}
                </p>
              </div>
            )}

            {portfolio.projectUrl && (
              <div className="flex items-center gap-2">
                <ExternalLink size={16} className="text-primary" />
                <a
                  href={portfolio.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  {portfolio.projectUrl}
                </a>
              </div>
            )}

            <Separator />

            {/* Freelancer info card */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Исполнитель</h4>
              <Card
                className="border-border/50 cursor-pointer hover:shadow-md transition-shadow"
                onClick={handleFreelancerClick}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                    <AvatarImage src={portfolio.freelancer.avatar} alt={portfolio.freelancer.name} />
                    <AvatarFallback className="text-lg bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                      {portfolio.freelancer.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-base group-hover:text-primary transition-colors">
                      {portfolio.freelancer.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{portfolio.freelancer.title}</p>
                    {portfolio.freelancer.location && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin size={12} /> {portfolio.freelancer.location}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {avgRating > 0 && (
                      <div className="mb-1">
                        <Stars rating={avgRating} size={14} />
                      </div>
                    )}
                    <p className="text-lg font-bold text-rose-600 dark:text-rose-400">
                      {formatHourlyRate(portfolio.freelancer.hourlyRate)}/ч
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  PORTFOLIO VIEW                                                     */
/* ------------------------------------------------------------------ */

function PortfolioView() {
  const { data: portfoliosData, isLoading } = useQuery<{ portfolios: PortfolioItem[] }>({
    queryKey: ['portfolios'],
    queryFn: () => fetch('/api/portfolios').then(r => r.json()),
  });

  const portfolios = portfoliosData?.portfolios || [];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold">
          Портфолио
          {portfolios.length > 0 && (
            <span className="ml-2 text-base font-normal text-muted-foreground">
              ({portfolios.length})
            </span>
          )}
        </h2>
        <p className="text-muted-foreground mt-1">
          Лучшие работы фрилансеров нашей платформы
        </p>
      </div>

      {isLoading ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div key={i} variants={itemVariants}>
              <PortfolioCardSkeleton />
            </motion.div>
          ))}
        </motion.div>
      ) : portfolios.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <ImageIcon size={48} className="mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-semibold text-muted-foreground mb-2">Работы не найдены</h3>
          <p className="text-muted-foreground">Портфолио пока пусто</p>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
        >
          {portfolios.map(p => (
            <PortfolioCard key={p.id} portfolio={p} />
          ))}
        </motion.div>
      )}
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  PROFILE VIEW                                                       */
/* ------------------------------------------------------------------ */

function ProfileView() {
  const { currentUser, setShowRegisterModal } = useAppStore();

  if (!currentUser) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center"
      >
        <User size={64} className="mx-auto text-muted-foreground/30 mb-6" />
        <h2 className="text-2xl font-bold mb-3">Профиль</h2>
        <p className="text-muted-foreground mb-6">
          Войдите в аккаунт, чтобы просмотреть свой профиль
        </p>
        <Button onClick={() => setShowRegisterModal(true)}>
          <LogIn size={16} className="mr-2" />
          Войти / Зарегистрироваться
        </Button>
      </motion.section>
    );
  }

  const skills: string[] = ['React', 'TypeScript', 'Node.js', 'Figma'];
  const stats = {
    projects: 12,
    rating: 4.8,
    earnings: '385 000 ₽',
  };

  const roleConfig = roleBadgeConfig[currentUser.role] || roleBadgeConfig.freelancer;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Профиль</h2>
        <p className="text-muted-foreground">Ваша личная информация</p>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          {/* Profile header */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8 pb-8 border-b">
            <Avatar className="h-24 w-24 ring-4 ring-primary/10">
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
              <AvatarFallback className="text-2xl bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                {currentUser.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left flex-1">
              <div className="flex items-center gap-3 justify-center sm:justify-start">
                <h3 className="text-2xl font-bold">{currentUser.name}</h3>
              </div>
              <p className="text-muted-foreground mt-1">{currentUser.title || roleConfig.label}</p>
              <div className="flex items-center gap-4 mt-3 justify-center sm:justify-start text-sm text-muted-foreground">
                {currentUser.location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={14} /> {currentUser.location}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Mail size={14} /> {currentUser.email}
                </span>
              </div>
              <Badge className={cn('mt-3', roleConfig.className)}>
                {roleConfig.label}
              </Badge>
            </div>
            <Button variant="outline" onClick={() => toast.info('Редактирование профиля скоро будет доступно')}>
              <Settings size={16} className="mr-2" />
              Редактировать
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="text-center p-5 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/50">
              <Briefcase size={22} className="mx-auto text-rose-600 dark:text-rose-400 mb-2" />
              <p className="text-2xl font-bold">{stats.projects}</p>
              <p className="text-sm text-muted-foreground">Проектов</p>
            </div>
            <div className="text-center p-5 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/50">
              <Star size={22} className="mx-auto text-rose-500 mb-2" />
              <p className="text-2xl font-bold">{stats.rating}</p>
              <p className="text-sm text-muted-foreground">Средний рейтинг</p>
            </div>
            <div className="text-center p-5 rounded-xl bg-muted/50 border">
              <TrendingUp size={22} className="mx-auto text-muted-foreground mb-2" />
              <p className="text-2xl font-bold">{stats.earnings}</p>
              <p className="text-sm text-muted-foreground">Заработок</p>
            </div>
          </div>

          {/* Skills */}
          <div className="mb-6">
            <h4 className="text-sm font-semibold mb-3">Навыки</h4>
            <div className="flex flex-wrap gap-2">
              {skills.map(skill => (
                <Badge key={skill} variant="secondary" className="text-sm px-3 py-1">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  HELP VIEW                                                          */
/* ------------------------------------------------------------------ */

const faqItems = [
  {
    question: 'Как разместить заказ на платформе?',
    answer: 'Нажмите кнопку «Разместить заказ» в навигации или в главном меню. Заполните форму: укажите название, описание, категорию, бюджет и сроки. После публикации ваш заказ появится в ленте, и фрилансеры смогут отправлять отклики.',
  },
  {
    question: 'Как стать исполнителем и получать заказы?',
    answer: 'Зарегистрируйтесь на платформе, выбрав роль «Фрилансер». Заполните свой профиль, добавьте портфолио. Затем просматривайте ленту заказов и отправляйте отклики на интересные проекты. Заказчик выберет исполнителя по откликам.',
  },
  {
    question: 'Как выбрать исполнителя для своего проекта?',
    answer: 'После публикации заказа вы начнёте получать отклики от фрилансеров. Ознакомьтесь с профилями, рейтингами и портфолио кандидатов. Выберите наиболее подходящего исполнителя и свяжитесь с ним для обсуждения деталей.',
  },
  {
    question: 'Безопасна ли платформа для сделок?',
    answer: 'FreelanceHub предоставляет защищённую среду для взаимодействия заказчиков и исполнителей. Мы рекомендуем использовать безопасные способы оплаты, фиксировать условия в письменном виде и проверять портфолио исполнителя перед началом работы.',
  },
  {
    question: 'Как оставить отзыв об исполнителе?',
    answer: 'После завершения проекта вы можете оценить работу исполнителя, перейдя в его профиль. Нажмите на рейтинг и оставьте письменный отзыв. Это поможет другим пользователям сделать правильный выбор.',
  },
  {
    question: 'Могу ли я изменить или удалить свой заказ?',
    answer: 'Да, вы можете отредактировать или удалить свой заказ в любой момент до выбора исполнителя. Перейдите в детальную страницу заказа и нажмите кнопку редактирования. После начала работы изменения возможны только по согласованию с исполнителем.',
  },
  {
    question: 'Какие категории проектов доступны на платформе?',
    answer: 'На платформе доступны следующие категории: Веб-разработка, Дизайн, Мобильная разработка, Копирайтинг, Маркетинг, Анимация и видео, AI и Machine Learning, DevOps. Выберите подходящую категорию при публикации заказа или поиске проектов.',
  },
  {
    question: 'Как связаться с поддержкой платформы?',
    answer: 'Вы можете связаться с нами через раздел «Контакты» в подвале сайта. Также доступна форма обратной связи, электронная почта и социальные сети. Мы отвечаем в течение 24 часов в рабочие дни.',
  },
];

function HelpView() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Помощь</h2>
        <p className="text-muted-foreground">
          Часто задаваемые вопросы о работе платформы
        </p>
      </div>

      <div className="space-y-3">
        {faqItems.map((item, idx) => (
          <Card
            key={idx}
            className="border-border/50 overflow-hidden cursor-pointer hover:border-primary/30 transition-colors"
            onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
          >
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold text-sm sm:text-base">{item.question}</h3>
                <ChevronDown
                  size={18}
                  className={cn(
                    "shrink-0 text-muted-foreground transition-transform duration-200",
                    openIndex === idx && "rotate-180"
                  )}
                />
              </div>
              {openIndex === idx && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 pt-3 border-t"
                >
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  RULES VIEW                                                         */
/* ------------------------------------------------------------------ */

function RulesView() {
  const sections = [
    {
      icon: <Shield size={22} />,
      title: 'Общие правила',
      items: [
        'Уважайте других пользователей платформы. Запрещены оскорбления, угрозы и дискриминация любого вида.',
        'Используйте платформу в законных целях. Все заказы и услуги должны соответствовать законодательству РФ.',
        'Предоставляйте достоверную информацию о себе, своих навыках и опыте работы.',
        'Соблюдайте авторские права при размещении портфолио и выполнении заказов.',
        'Не создавайте фейковые аккаунты и не используйте автоматизированные средства для накрутки.',
      ],
    },
    {
      icon: <Briefcase size={22} />,
      title: 'Для заказчиков',
      items: [
        'Чётко описывайте требования к проекту, сроки и бюджет в заказе.',
        'Своевременно отвечайте на отклики фрилансеров и предоставляйте обратную связь.',
        'Оплачивайте выполненную работу в согласованные сроки.',
        'Не запрашивайте бесплатную работу в качестве «тестового задания».',
        'Оставляйте честные отзывы после завершения сотрудничества.',
      ],
    },
    {
      icon: <Users size={22} />,
      title: 'Для исполнителей',
      items: [
        'Отправляйте отклики только на те проекты, которые можете реально выполнить.',
        'Указывайте реальную стоимость и сроки при отправке отклика.',
        'Соблюдайте дедлайны и держите заказчика в курсе прогресса.',
        'Передавайте заказчику исходные файлы и документацию по проекту.',
        'Не делитесь контактными данными клиентов без их согласия.',
      ],
    },
    {
      icon: <X size={22} />,
      title: 'Запрещённые действия',
      items: [
        'Публикация контента, нарушающего закон (мошенничество, спам, вредоносное ПО).',
        'Реклама сторонних сервисов и продуктов без согласования с администрацией.',
        'Попытки обхода системы оплаты и вывода средств.',
        'Копирование чужих портфолио и выдавание их за свои.',
        'Угрозы, шантаж и вымогательство в отношении других пользователей.',
        'Использование уязвимостей платформы для получения несанкционированного доступа.',
      ],
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Правила платформы</h2>
        <p className="text-muted-foreground">
          Ознакомьтесь с правилами перед началом работы
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <Card key={idx} className="border-border/50">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {section.icon}
                </div>
                <h3 className="text-lg font-semibold">{section.title}</h3>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-3">
                {section.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  CONTACTS VIEW                                                      */
/* ------------------------------------------------------------------ */

function ContactsView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    setTimeout(() => {
      toast.success('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
      setName('');
      setEmail('');
      setMessage('');
      setSending(false);
    }, 1000);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Контакты</h2>
        <p className="text-muted-foreground">
          Свяжитесь с нами любым удобным способом
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact info */}
        <div className="space-y-6">
          <Card className="border-border/50">
            <CardContent className="p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Электронная почта</h4>
                  <p className="text-sm text-muted-foreground mt-0.5">support@freelancehub.ru</p>
                  <p className="text-sm text-muted-foreground">info@freelancehub.ru</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Телефон</h4>
                  <p className="text-sm text-muted-foreground mt-0.5">+7 (495) 123-45-67</p>
                  <p className="text-xs text-muted-foreground">Пн-Пт, 10:00 — 19:00 (МСК)</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Адрес</h4>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    г. Москва, ул. Примерная, д. 42, офис 301
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-6">
              <h4 className="font-semibold text-sm mb-3">Мы в соцсетях</h4>
              <div className="flex gap-3">
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Github size={18} />
                </Button>
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Twitter size={18} />
                </Button>
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Linkedin size={18} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact form */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <MessageSquare size={20} />
              </div>
              <div>
                <h3 className="font-semibold">Напишите нам</h3>
                <p className="text-sm text-muted-foreground">Мы ответим в течение 24 часов</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Имя</Label>
                <Input
                  id="contact-name"
                  placeholder="Ваше имя"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Электронная почта</Label>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Сообщение</Label>
                <Textarea
                  id="contact-message"
                  placeholder="Ваше сообщение..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" disabled={sending} className="w-full">
                {sending ? (
                  <Loader2 size={16} className="mr-2 animate-spin" />
                ) : (
                  <Send size={16} className="mr-2" />
                )}
                Отправить
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  BLOG VIEW                                                          */
/* ------------------------------------------------------------------ */

const blogPosts = [
  {
    id: '1',
    title: 'Топ-10 навыков для фрилансера в 2025 году',
    excerpt: 'Узнайте, какие навыки наиболее востребованы на рынке фриланса и как развивать свою экспертизу для получения высокооплачиваемых заказов.',
    date: '15 янв 2025',
    category: 'Карьера',
    categoryColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  },
  {
    id: '2',
    title: 'Как составить портфолио, которое привлекает клиентов',
    excerpt: 'Пошаговое руководство по созданию впечатляющего портфолио. Советы по выбору проектов, оформлению и представлению работ.',
    date: '8 янв 2025',
    category: 'Портфолио',
    categoryColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  },
  {
    id: '3',
    title: 'Удалённая работа: как остаться продуктивным',
    excerpt: 'Практические советы по организации рабочего дня, управлению временем и поддержанию баланса между работой и личной жизнью.',
    date: '2 янв 2025',
    category: 'Продуктивность',
    categoryColor: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
  },
  {
    id: '4',
    title: 'Защита прав фрилансера: юридические аспекты',
    excerpt: 'Что нужно знать о договорах, авторском праве и налогообложении. Как защитить себя от недобросовестных заказчиков.',
    date: '25 дек 2024',
    category: 'Закон',
    categoryColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  },
  {
    id: '5',
    title: 'AI-инструменты, которые экономят время фрилансера',
    excerpt: 'Обзор полезных нейросетей и автоматизаций для дизайнеров, разработчиков и копирайтеров. Ускорьте рутинные задачи.',
    date: '18 дек 2024',
    category: 'Инструменты',
    categoryColor: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
  },
  {
    id: '6',
    title: 'Как правильно оценивать стоимость проекта',
    excerpt: 'Методики расчёта цены за работу: почасовая оплата, фиксированная цена, оценка по ценности. Советы по переговорам с заказчиком.',
    date: '10 дек 2024',
    category: 'Финансы',
    categoryColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  },
];

function BlogView() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Блог</h2>
        <p className="text-muted-foreground">
          Полезные статьи о фрилансе, разработке и карьере
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map(post => (
          <motion.div
            key={post.id}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              className="cursor-pointer overflow-hidden hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-300 border-border/50 group h-full flex flex-col"
              onClick={() => toast.info('Статья скоро будет доступна')}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={post.categoryColor}>{post.category}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar size={12} />
                    {post.date}
                  </span>
                </div>
                <h3 className="font-semibold text-base group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h3>
              </CardHeader>
              <CardContent className="pb-4 flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {post.excerpt}
                </p>
              </CardContent>
              <CardFooter className="pt-3 border-t bg-muted/30 mt-auto">
                <span className="text-sm text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                  Читать далее
                  <ChevronRight size={14} />
                </span>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  FOOTER                                                             */
/* ------------------------------------------------------------------ */

function Footer() {
  const { setCurrentView, setSelectedCategory, currentUser, setShowRegisterModal } = useAppStore();

  const footerNavItems: { label: string; view: View }[] = (() => {
    const items = [
      { label: 'Лента заказов', view: 'feed' as View },
      { label: 'Исполнители', view: 'freelancers' as View },
      { label: 'Портфолио', view: 'portfolio' as View },
    ];
    if (currentUser && currentUser.role !== 'freelancer') {
      items.push({ label: 'Разместить заказ', view: 'create' as View });
    }
    items.push({ label: 'Профиль', view: 'profile' as View });
    return items;
  })();

  const handleNav = (view: View) => {
    if (view === 'create' && !currentUser) {
      setShowRegisterModal(true);
      return;
    }
    setCurrentView(view);
    // Use requestAnimationFrame to scroll after React re-render
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  };

  const handleCategoryNav = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentView('feed');
    // Wait for view to render, then scroll to feed section
    setTimeout(() => {
      const el = document.getElementById('feed-section');
      if (el) {
        const headerOffset = 80;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: elementPosition - headerOffset, behavior: 'smooth' });
      }
    }, 200);
  };

  return (
    <footer className="border-t bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-lg">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Briefcase size={16} className="text-primary-foreground" />
              </div>
              <span className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                FreelanceHub
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Крупнейшая русскоязычная платформа для поиска фрилансеров и удалённой работы.
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Github size={18} />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Twitter size={18} />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Linkedin size={18} />
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold mb-3">Навигация</h4>
            <ul className="space-y-2">
              {footerNavItems.map(item => (
                <li key={item.view}>
                  <button
                    onClick={() => handleNav(item.view)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-3">Категории</h4>
            <ul className="space-y-2">
              {[
                { label: 'Веб-разработка', slug: 'web-development' },
                { label: 'Дизайн', slug: 'design' },
                { label: 'Мобильная разработка', slug: 'mobile-development' },
                { label: 'AI и Machine Learning', slug: 'ai-ml' },
                { label: 'Копирайтинг', slug: 'copywriting' },
              ].map(item => (
                <li key={item.slug}>
                  <button
                    onClick={() => handleCategoryNav(item.slug)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-3">Поддержка</h4>
            <ul className="space-y-2">
              {[
                { label: 'Помощь', view: 'help' as View },
                { label: 'Правила', view: 'rules' as View },
                { label: 'Контакты', view: 'contacts' as View },
                { label: 'Блог', view: 'blog' as View },
              ].map(item => (
                <li key={item.view}>
                  <button
                    onClick={() => handleNav(item.view)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} FreelanceHub. Все права защищены.</p>
          <div className="flex gap-4">
            <button onClick={() => toast.info('Политика конфиденциальности скоро будет доступна')} className="hover:text-primary transition-colors">Политика конфиденциальности</button>
            <button onClick={() => toast.info('Условия использования скоро будут доступны')} className="hover:text-primary transition-colors">Условия использования</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE                                                          */
/* ------------------------------------------------------------------ */

export default function HomePage() {
  const { currentView } = useAppStore();

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {currentView === 'feed' && (
              <motion.div
                key="feed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <HeroSection />
                <JobFeedView />
              </motion.div>
            )}

            {currentView === 'create' && (
              <motion.div
                key="create"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <CreateJobView />
              </motion.div>
            )}

            {currentView === 'freelancers' && (
              <motion.div
                key="freelancers"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <FreelancersView />
              </motion.div>
            )}

            {currentView === 'portfolio' && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <PortfolioView />
              </motion.div>
            )}

            {currentView === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ProfileView />
              </motion.div>
            )}

            {currentView === 'help' && (
              <motion.div
                key="help"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <HelpView />
              </motion.div>
            )}

            {currentView === 'rules' && (
              <motion.div
                key="rules"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <RulesView />
              </motion.div>
            )}

            {currentView === 'contacts' && (
              <motion.div
                key="contacts"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ContactsView />
              </motion.div>
            )}

            {currentView === 'blog' && (
              <motion.div
                key="blog"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <BlogView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer />

        {/* Dialogs */}
        <JobDetailDialog />
        <FreelancerDetailDialog />
        <PortfolioDetailDialog />
        <AuthDialog />
      </div>
    </TooltipProvider>
  );
}