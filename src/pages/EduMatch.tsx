import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    GraduationCap, Search, Star, MapPin, Clock, Users, ChevronRight,
    BookOpen, Microscope, Stethoscope, Brain, Heart, Shield,
    Filter, X, CheckCircle, Sparkles, ArrowLeft, Globe,
    Award, Zap, BarChart3, Wifi
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PixelButton from '../components/PixelButton';

// ─── Types ───────────────────────────────────────────────────────────────────
interface Program {
    id: string;
    name: string;
    institution: string;
    category: Category;
    mode: 'Online' | 'Offline' | 'Hybrid';
    duration: string;
    rating: number;
    reviews: number;
    students: number;
    fee: number;
    currency: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    tags: string[];
    city: string;
    country: string;
    highlights: string[];
    aiMatch: number; // 0-100 AI match score
    featured?: boolean;
    accredited?: boolean;
}

type Category = 'Medical' | 'Nursing' | 'Pharmacy' | 'Research' | 'Mental Health' | 'Public Health';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const PROGRAMS: Program[] = [
    {
        id: '1',
        name: 'AI in Clinical Diagnostics',
        institution: 'Apollo Health Academy',
        category: 'Medical',
        mode: 'Hybrid',
        duration: '6 weeks',
        rating: 4.9,
        reviews: 1204,
        students: 8450,
        fee: 4999,
        currency: '₹',
        level: 'Intermediate',
        tags: ['AI', 'Diagnostics', 'Machine Learning'],
        city: 'Mumbai',
        country: 'India',
        highlights: ['Live case studies', 'Mentor-led sessions', 'Certificate'],
        aiMatch: 97,
        featured: true,
        accredited: true,
    },
    {
        id: '2',
        name: 'Advanced Nursing Practice',
        institution: 'National Institute of Health Sciences',
        category: 'Nursing',
        mode: 'Online',
        duration: '12 weeks',
        rating: 4.7,
        reviews: 892,
        students: 5600,
        fee: 2999,
        currency: '₹',
        level: 'Advanced',
        tags: ['Nursing', 'ICU', 'Emergency Care'],
        city: 'Delhi',
        country: 'India',
        highlights: ['Industry-recognized', 'Simulation labs', 'Job placement'],
        aiMatch: 91,
        featured: true,
        accredited: true,
    },
    {
        id: '3',
        name: 'Clinical Pharmacology & Drug Safety',
        institution: 'Medscope Institute',
        category: 'Pharmacy',
        mode: 'Online',
        duration: '8 weeks',
        rating: 4.6,
        reviews: 634,
        students: 3200,
        fee: 1999,
        currency: '₹',
        level: 'Intermediate',
        tags: ['Pharmacology', 'Drug Safety', 'FDA Compliance'],
        city: 'Bangalore',
        country: 'India',
        highlights: ['Peer review access', 'Live Q&A', 'Downloadable notes'],
        aiMatch: 85,
        accredited: true,
    },
    {
        id: '4',
        name: 'Neuroscience & Brain Health',
        institution: 'NeuroMed Academy',
        category: 'Mental Health',
        mode: 'Hybrid',
        duration: '10 weeks',
        rating: 4.8,
        reviews: 765,
        students: 4100,
        fee: 5499,
        currency: '₹',
        level: 'Advanced',
        tags: ['Neuroscience', 'Psychology', 'Cognitive Health'],
        city: 'Chennai',
        country: 'India',
        highlights: ['Brain imaging workshops', 'Research paper access', 'Expert faculty'],
        aiMatch: 88,
        featured: true,
    },
    {
        id: '5',
        name: 'Epidemiology & Disease Surveillance',
        institution: 'Global Health University',
        category: 'Public Health',
        mode: 'Online',
        duration: '4 weeks',
        rating: 4.5,
        reviews: 428,
        students: 7800,
        fee: 0,
        currency: '₹',
        level: 'Beginner',
        tags: ['Epidemiology', 'Public Health', 'Free Course'],
        city: 'Hyderabad',
        country: 'India',
        highlights: ['Free access', 'WHO-aligned curriculum', 'Certificate'],
        aiMatch: 79,
        accredited: true,
    },
    {
        id: '6',
        name: 'Biomedical Research Methodology',
        institution: 'Apex Research Institute',
        category: 'Research',
        mode: 'Offline',
        duration: '16 weeks',
        rating: 4.9,
        reviews: 312,
        students: 920,
        fee: 9999,
        currency: '₹',
        level: 'Advanced',
        tags: ['Research', 'Biomedical', 'Clinical Trials'],
        city: 'Pune',
        country: 'India',
        highlights: ['Lab access', 'Publication support', 'PhD pathway'],
        aiMatch: 82,
        featured: true,
        accredited: true,
    },
    {
        id: '7',
        name: 'Mental Health First Responder',
        institution: 'MindCare Foundation',
        category: 'Mental Health',
        mode: 'Online',
        duration: '3 weeks',
        rating: 4.6,
        reviews: 1890,
        students: 22000,
        fee: 999,
        currency: '₹',
        level: 'Beginner',
        tags: ['Mental Health', 'Crisis Support', 'Community Health'],
        city: 'Kolkata',
        country: 'India',
        highlights: ['Community-driven', 'Real scenarios', 'Certificate'],
        aiMatch: 74,
    },
    {
        id: '8',
        name: 'Telemedicine & Digital Health',
        institution: 'DigiHealth Institute',
        category: 'Medical',
        mode: 'Online',
        duration: '5 weeks',
        rating: 4.7,
        reviews: 543,
        students: 6300,
        fee: 2499,
        currency: '₹',
        level: 'Intermediate',
        tags: ['Telemedicine', 'Digital Health', 'Health Tech'],
        city: 'Mumbai',
        country: 'India',
        highlights: ['Live telemedicine demos', 'Tech integration', 'Startup mentorship'],
        aiMatch: 93,
        accredited: true,
    },
];

const CATEGORIES: { key: Category | 'All'; label: string; icon: any; color: string }[] = [
    { key: 'All', label: 'All Programs', icon: GraduationCap, color: 'text-slate-500' },
    { key: 'Medical', label: 'Medical', icon: Stethoscope, color: 'text-red-500' },
    { key: 'Nursing', label: 'Nursing', icon: Heart, color: 'text-pink-500' },
    { key: 'Pharmacy', label: 'Pharmacy', icon: Microscope, color: 'text-blue-500' },
    { key: 'Research', label: 'Research', icon: BookOpen, color: 'text-violet-500' },
    { key: 'Mental Health', label: 'Mental Health', icon: Brain, color: 'text-teal-500' },
    { key: 'Public Health', label: 'Public Health', icon: Shield, color: 'text-green-500' },
];

const STATS = [
    { label: 'Active Programs', value: '1,200+', icon: BookOpen, color: 'text-blue-500' },
    { label: 'Partner Institutions', value: '340+', icon: GraduationCap, color: 'text-emerald-500' },
    { label: 'Students Placed', value: '85,000+', icon: Users, color: 'text-violet-500' },
    { label: 'AI Match Accuracy', value: '96.4%', icon: Zap, color: 'text-orange-500' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────
const MatchBadge = ({ score }: { score: number }) => {
    const color = score >= 90 ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
        : score >= 80 ? 'bg-blue-100 text-blue-700 border-blue-200'
            : 'bg-slate-100 text-slate-600 border-slate-200';
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${color}`}>
            <Zap size={10} className="fill-current" />
            {score}% AI Match
        </span>
    );
};

const ModeBadge = ({ mode }: { mode: Program['mode'] }) => {
    const map = {
        Online: { cls: 'bg-blue-50 text-blue-600 border-blue-100', icon: Wifi },
        Offline: { cls: 'bg-slate-50 text-slate-600 border-slate-100', icon: MapPin },
        Hybrid: { cls: 'bg-violet-50 text-violet-600 border-violet-100', icon: Globe },
    };
    const { cls, icon: Icon } = map[mode];
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${cls}`}>
            <Icon size={10} />
            {mode}
        </span>
    );
};

const StarRow = ({ rating, reviews }: { rating: number; reviews: number }) => (
    <div className="flex items-center gap-2">
        <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    size={12}
                    className={i < Math.floor(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}
                />
            ))}
        </div>
        <span className="text-xs font-bold text-slate-500">{rating} ({reviews.toLocaleString()})</span>
    </div>
);

const ProgramCard = ({ program, index }: { program: Program; index: number }) => {
    const [enrolled, setEnrolled] = useState(false);
    const catMeta = CATEGORIES.find(c => c.key === program.category);
    const CatIcon = catMeta?.icon ?? BookOpen;

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 120 }}
            className={`relative bg-white rounded-[2rem] border p-7 shadow-sm hover:shadow-xl hover:scale-[1.015] transition-all duration-300 flex flex-col gap-5 ${program.featured ? 'border-blue-200 ring-1 ring-blue-100' : 'border-slate-200'}`}
        >
            {/* Featured banner */}
            {program.featured && (
                <div className="absolute top-0 right-6 -translate-y-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-violet-500 text-white text-[9px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-md flex items-center gap-1">
                        <Sparkles size={9} /> Featured
                    </span>
                </div>
            )}

            {/* Header */}
            <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 bg-slate-50 border border-slate-100 shadow-inner`}>
                    <CatIcon size={26} className={catMeta?.color ?? 'text-slate-400'} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <MatchBadge score={program.aiMatch} />
                        {program.accredited && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">
                                <Award size={9} /> Accredited
                            </span>
                        )}
                    </div>
                    <h3 className="text-base font-black text-slate-900 leading-tight tracking-tight truncate">{program.name}</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">{program.institution}</p>
                </div>
            </div>

            {/* Badges row */}
            <div className="flex flex-wrap gap-2">
                <ModeBadge mode={program.mode} />
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border bg-slate-50 text-slate-600 border-slate-100">
                    <Clock size={10} /> {program.duration}
                </span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border
                    ${program.level === 'Beginner' ? 'bg-green-50 text-green-600 border-green-100'
                        : program.level === 'Intermediate' ? 'bg-yellow-50 text-yellow-600 border-yellow-100'
                            : 'bg-red-50 text-red-600 border-red-100'}`}>
                    <BarChart3 size={10} /> {program.level}
                </span>
            </div>

            {/* Stars */}
            <StarRow rating={program.rating} reviews={program.reviews} />

            {/* Highlights */}
            <ul className="space-y-1.5">
                {program.highlights.map(h => (
                    <li key={h} className="flex items-center gap-2 text-xs font-bold text-slate-500">
                        <CheckCircle size={13} className="text-emerald-400 flex-shrink-0" />
                        {h}
                    </li>
                ))}
            </ul>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
                {program.tags.map(t => (
                    <span key={t} className="text-[9px] font-black uppercase tracking-widest px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-slate-400">
                        {t}
                    </span>
                ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-auto">
                <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fee</p>
                    <p className="text-xl font-black text-slate-900">
                        {program.fee === 0 ? (
                            <span className="text-emerald-500">FREE</span>
                        ) : (
                            <>{program.currency}{program.fee.toLocaleString()}</>
                        )}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5">
                        <Users size={9} /> {program.students.toLocaleString()} enrolled
                    </p>
                </div>
                <PixelButton
                    color={enrolled ? 'secondary' : 'primary'}
                    onClick={() => setEnrolled(e => !e)}
                    className="px-6"
                >
                    {enrolled ? <><CheckCircle size={14} /> Enrolled</> : <>Enroll <ChevronRight size={14} /></>}
                </PixelButton>
            </div>
        </motion.div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const EduMatch = () => {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
    const [selectedMode, setSelectedMode] = useState<Program['mode'] | 'All'>('All');
    const [selectedLevel, setSelectedLevel] = useState<Program['level'] | 'All'>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState<'aiMatch' | 'rating' | 'fee'>('aiMatch');
    const [showFreeOnly, setShowFreeOnly] = useState(false);

    const filtered = useMemo(() => {
        let list = [...PROGRAMS];
        if (selectedCategory !== 'All') list = list.filter(p => p.category === selectedCategory);
        if (selectedMode !== 'All') list = list.filter(p => p.mode === selectedMode);
        if (selectedLevel !== 'All') list = list.filter(p => p.level === selectedLevel);
        if (showFreeOnly) list = list.filter(p => p.fee === 0);
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.institution.toLowerCase().includes(q) ||
                p.tags.some(t => t.toLowerCase().includes(q))
            );
        }
        list.sort((a, b) => {
            if (sortBy === 'aiMatch') return b.aiMatch - a.aiMatch;
            if (sortBy === 'rating') return b.rating - a.rating;
            if (sortBy === 'fee') return a.fee - b.fee;
            return 0;
        });
        return list;
    }, [selectedCategory, selectedMode, selectedLevel, searchQuery, sortBy, showFreeOnly]);

    const activeFilterCount = [
        selectedCategory !== 'All',
        selectedMode !== 'All',
        selectedLevel !== 'All',
        showFreeOnly,
    ].filter(Boolean).length;

    const clearFilters = () => {
        setSelectedCategory('All');
        setSelectedMode('All');
        setSelectedLevel('All');
        setShowFreeOnly(false);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] overflow-x-hidden text-slate-900 pb-24 selection:bg-primary/20">
            {/* Background glows */}
            <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-violet-400 rounded-full blur-[160px] animate-float" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-400 rounded-full blur-[160px] animate-float" style={{ animationDelay: '-3s' }} />
            </div>

            {/* ── Nav ── */}
            <nav className="relative z-50 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto backdrop-blur-md border-b border-slate-100/60">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors text-[10px] font-black uppercase tracking-widest py-2 px-4 border border-slate-200 rounded-full bg-white/60 shadow-sm"
                >
                    <ArrowLeft size={14} /> Home
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-md">
                        <GraduationCap size={18} className="text-white" />
                    </div>
                    <div>
                        <span className="font-black text-lg tracking-tighter text-slate-900 italic">Edu<span className="text-blue-500">Match</span></span>
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">AI Education Portal</p>
                    </div>
                </div>

                <PixelButton color="primary" onClick={() => navigate('/auth')} className="text-sm">
                    Get Started <ChevronRight size={14} />
                </PixelButton>
            </nav>

            {/* ── Hero ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-8 pt-14 pb-10 text-center">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 bg-blue-50 border border-blue-100 px-4 py-2 rounded-full mb-6">
                        <Sparkles size={10} /> AI-Powered Educational Matching
                    </p>
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 uppercase tracking-tighter italic leading-none mb-5">
                        Find Your Perfect<br />
                        <span className="text-blue-500">Health Program</span>
                    </h1>
                    <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
                        Our AI analyses your background, goals, and learning style to match you with the best medical and health education programs across India.
                    </p>
                </motion.div>

                {/* Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12"
                >
                    {STATS.map(s => (
                        <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm text-center">
                            <s.icon size={20} className={`${s.color} mx-auto mb-2`} />
                            <p className="text-2xl font-black text-slate-900">{s.value}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{s.label}</p>
                        </div>
                    ))}
                </motion.div>
            </section>

            {/* ── Search + Filter Bar ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-8 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search programs, institutions, topics..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-5 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all font-bold text-slate-900 placeholder:text-slate-400"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Sort */}
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as typeof sortBy)}
                        className="px-5 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm font-bold text-slate-700 focus:outline-none focus:border-blue-400 appearance-none cursor-pointer"
                    >
                        <option value="aiMatch">Sort: AI Match</option>
                        <option value="rating">Sort: Rating</option>
                        <option value="fee">Sort: Fee (Low→High)</option>
                    </select>

                    {/* Filter Toggle */}
                    <button
                        onClick={() => setShowFilters(f => !f)}
                        className={`flex items-center gap-2 px-6 py-4 rounded-2xl border font-black text-sm transition-all ${showFilters ? 'bg-blue-500 text-white border-blue-500 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'}`}
                    >
                        <Filter size={16} />
                        Filters
                        {activeFilterCount > 0 && (
                            <span className="w-5 h-5 rounded-full bg-white text-blue-600 text-[10px] font-black flex items-center justify-center">
                                {activeFilterCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Expanded Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                                {/* Mode */}
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">Delivery Mode</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(['All', 'Online', 'Offline', 'Hybrid'] as const).map(m => (
                                            <button
                                                key={m}
                                                onClick={() => setSelectedMode(m)}
                                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border transition-all ${selectedMode === m ? 'bg-blue-500 text-white border-blue-500' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300'}`}
                                            >
                                                {m}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Level */}
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">Skill Level</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(l => (
                                            <button
                                                key={l}
                                                onClick={() => setSelectedLevel(l)}
                                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider border transition-all ${selectedLevel === l ? 'bg-violet-500 text-white border-violet-500' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-violet-300'}`}
                                            >
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Free only */}
                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                    <div>
                                        <p className="text-sm font-black text-slate-700">Free Programs Only</p>
                                        <p className="text-xs text-slate-400 font-bold">Show ₹0 courses</p>
                                    </div>
                                    <button
                                        onClick={() => setShowFreeOnly(f => !f)}
                                        className={`w-12 h-6 rounded-full transition-all relative ${showFreeOnly ? 'bg-emerald-500' : 'bg-slate-200'}`}
                                    >
                                        <div className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-all ${showFreeOnly ? 'left-6' : 'left-0.5'}`} />
                                    </button>
                                </div>

                                {activeFilterCount > 0 && (
                                    <button onClick={clearFilters} className="flex items-center gap-2 text-xs font-black text-red-500 hover:underline">
                                        <X size={12} /> Clear all filters
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </section>

            {/* ── Category Tabs ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-8 mb-8">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {CATEGORIES.map(cat => {
                        const Icon = cat.icon;
                        const active = selectedCategory === cat.key;
                        return (
                            <button
                                key={cat.key}
                                onClick={() => setSelectedCategory(cat.key as Category | 'All')}
                                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider border whitespace-nowrap transition-all flex-shrink-0 ${active ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}
                            >
                                <Icon size={14} className={active ? 'text-white' : cat.color} />
                                {cat.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* ── Programs Grid ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tighter italic">
                            {filtered.length > 0 ? `${filtered.length} Program${filtered.length !== 1 ? 's' : ''}` : 'No Programs Found'}
                        </h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {selectedCategory !== 'All' ? selectedCategory : 'All Categories'}
                            {searchQuery ? ` · "${searchQuery}"` : ''}
                        </p>
                    </div>
                    {activeFilterCount > 0 && (
                        <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs font-black text-red-500 hover:underline">
                            <X size={12} /> Clear filters
                        </button>
                    )}
                </div>

                {filtered.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-24 bg-white border border-slate-200 rounded-3xl"
                    >
                        <Search size={40} className="text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-black text-slate-700">No programs match your criteria</h3>
                        <p className="text-slate-400 text-sm font-bold mt-2">Try adjusting your filters or search query</p>
                        <button onClick={clearFilters} className="mt-6 text-blue-500 font-black text-sm hover:underline">
                            Reset all filters
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((program, i) => (
                            <ProgramCard key={program.id} program={program} index={i} />
                        ))}
                    </div>
                )}
            </section>

            {/* ── AI Advisor CTA ── */}
            <section className="relative z-10 max-w-7xl mx-auto px-8 mt-16">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-gradient-to-br from-blue-500 via-blue-600 to-violet-600 rounded-[2.5rem] p-12 text-white text-center shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                        <div className="absolute top-[-30%] left-[-10%] w-[60%] h-[80%] bg-white rounded-full blur-[80px]" />
                    </div>
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/30">
                            <Brain size={32} className="text-white" />
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic mb-4">
                            Let AI Choose <span className="opacity-80">For You</span>
                        </h2>
                        <p className="text-white/80 max-w-xl mx-auto font-medium leading-relaxed mb-8">
                            Answer 5 quick questions and our AI advisor will generate a personalised program shortlist tailored to your career goals and learning style.
                        </p>
                        <PixelButton color="secondary" onClick={() => navigate('/auth')} className="text-lg px-10">
                            Start AI Matching <Zap size={16} />
                        </PixelButton>
                    </div>
                </motion.div>
            </section>
        </div>
    );
};

export default EduMatch;
