

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Map as MapIcon, User, MessageCircle, Phone, 
  Navigation, AlertTriangle, Play, Video, ArrowRight, 
  MapPin, Siren, Lock, Battery, Signal, Menu, X, CheckCircle, RotateCcw, ChevronLeft, Zap, Bot, Edit2, LogOut, Search, Compass, Star, Share2, Info, Layers, Sun, Moon, Mountain, Globe as GlobeIcon, Building, Trash2, Plus, Save, BrainCircuit, Scan, Fingerprint, Eye, EyeOff, Pause, Flame, TrendingUp, Newspaper, BookOpen, ArrowUpRight, RefreshCw, Globe, Camera, Activity, Radio, Aperture, Loader2, Film, MonitorPlay, Upload, PlayCircle, Volume2 as VolumeIcon, VolumeX as VolumeXIcon, Settings, ChevronRight, Bell, ShieldCheck, FileText, Mic, Power, Crosshair
} from 'lucide-react';
import AIChat from './components/AIChat';
import { Screen, Tutorial, GeoLocation, MapPlace, MapLayer, EmergencyContact, UserProfile, DiscoverItem } from './types';
import { getFastSafetyTip, fetchSafetyNews, analyzeVisualThreat, analyzeVideoContent, getPreciseLocationContext } from './services/geminiService';
import FluidBackground from './components/FluidBackground';
import GradientText from './components/GlitchText';
import CustomCursor from './components/CustomCursor';
import { RakshaLogo } from './components/RakshaLogo';
import { GoogleGenAI } from "@google/genai";

// --- MOCK DATA (Fallback - STRICTLY WOMEN CENTRIC) ---
// Added generic sample video URLs for demonstration
const TUTORIALS: Tutorial[] = [
  { 
    id: '1', 
    title: 'CPR Basics', 
    category: 'Medical', 
    duration: '3:45', 
    thumbnail: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // Placeholder
    steps: ['Check responsiveness', 'Call Emergency Services', 'Begin compressions (100-120/min)']
  },
  { 
    id: '2', 
    title: 'Self Defense: Wrist Grab', 
    category: 'Defense', 
    duration: '2:10', 
    thumbnail: 'https://images.unsplash.com/photo-1552079256-7d0c6531953c?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // Placeholder
    steps: ['Base stance', 'Rotate wrist against thumb', 'Pull sharply towards you']
  },
  { 
    id: '3', 
    title: 'Stop Bleeding', 
    category: 'Medical', 
    duration: '4:20', 
    thumbnail: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // Placeholder
    steps: ['Apply direct pressure', 'Elevate the limb', 'Secure with bandage']
  },
  { 
    id: '4', 
    title: 'Legal Rights: Detainment', 
    category: 'Legal', 
    duration: '5:15', 
    thumbnail: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // Placeholder
    steps: ['Ask if you are free to go', 'Do not consent to searches', 'Ask for a lawyer immediately']
  },
  { 
    id: '5', 
    title: 'Fire Safety: Extinguisher', 
    category: 'Medical', 
    duration: '3:00', 
    thumbnail: 'https://images.unsplash.com/photo-1599423910397-6a56e1022630?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', // Placeholder
    steps: ['Pull the pin', 'Aim at the base of fire', 'Squeeze handle', 'Sweep side to side']
  },
  { 
    id: '6', 
    title: 'Pepper Spray Usage', 
    category: 'Defense', 
    duration: '2:45', 
    thumbnail: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    steps: ['Unlock safety mechanism', 'Aim for eyes and nose', 'Use short bursts', 'Move away immediately']
  },
  { 
    id: '7', 
    title: 'Stroke Recognition (FAST)', 
    category: 'Medical', 
    duration: '3:10', 
    thumbnail: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    steps: ['Face drooping?', 'Arm weakness?', 'Speech difficulty?', 'Time to call emergency services']
  },
  { 
    id: '8', 
    title: 'Workplace Harassment Rights', 
    category: 'Legal', 
    duration: '4:30', 
    thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    steps: ['Document every incident', 'Check company policy', 'File formal complaint', 'Seek legal counsel if ignored']
  },
  { 
    id: '9', 
    title: 'Rideshare Safety Guide', 
    category: 'Defense', 
    duration: '2:50', 
    thumbnail: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    steps: ['Verify license plate', 'Share ride status', 'Sit in back seat', 'Keep phone handy']
  },
  { 
    id: '10', 
    title: 'Choking Rescue (Heimlich)', 
    category: 'Medical', 
    duration: '3:20', 
    thumbnail: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=1000&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    steps: ['Stand behind person', 'Make a fist above navel', 'Grasp fist with other hand', 'Thrust inward and upward']
  }
];

const DISCOVER_ITEMS_FALLBACK: DiscoverItem[] = [
  {
    id: 'd1',
    title: 'New "She-Box" Portal Launched for Workplace Complaints',
    summary: 'Government upgrades online portal for registering sexual harassment complaints at workplaces.',
    source: 'Ministry WCD',
    timeAgo: '3h ago',
    imageUrl: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop',
    category: 'Alert',
    url: 'https://www.google.com/search?q=She-Box+Portal+Launch'
  },
  {
    id: 'd2',
    title: 'Beware of "Digital Arrest" Scams Targeting Women',
    summary: 'Cybercriminals impersonating police are targeting women with fake threats. Stay alert.',
    source: 'Cyber Crime Unit',
    timeAgo: '5h ago',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=800&auto=format&fit=crop',
    category: 'Cyber',
    url: 'https://www.google.com/search?q=Digital+Arrest+Scam+Women'
  },
  {
    id: 'd3',
    title: 'Women Helpline 181 Now Integrated with Police Control',
    summary: 'Direct integration ensures faster response times for distress calls in metro cities.',
    source: 'City News',
    timeAgo: '1d ago',
    imageUrl: 'https://images.unsplash.com/photo-1623869279505-87c2f0f491c9?q=80&w=800&auto=format&fit=crop',
    category: 'Global',
    url: 'https://www.google.com/search?q=Women+Helpline+181+Updates'
  },
  {
    id: 'd4',
    title: 'Top 5 Grants for Women Entrepreneurs in 2025',
    summary: 'New funding opportunities announced for women-led startups in tech and sustainability.',
    source: 'Business Daily',
    timeAgo: '2d ago',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop',
    category: 'Tech',
    url: 'https://www.google.com/search?q=Grants+for+Women+Entrepreneurs+2025'
  }
];

// Helper to get address from Nominatim (OpenStreetMap)
const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        // Construct a clean address
        const addr = data.address;
        if (!addr) return "Unknown Location";
        
        const parts = [];
        if (addr.road) parts.push(addr.road);
        if (addr.suburb) parts.push(addr.suburb);
        else if (addr.neighbourhood) parts.push(addr.neighbourhood);
        if (addr.city) parts.push(addr.city);
        
        return parts.length > 0 ? parts.join(', ') : data.display_name?.split(',').slice(0, 2).join(',') || "Location Detected";
    } catch (e) {
        return "Location Detected";
    }
};

// --- VIDEO PLAYER COMPONENT ---
const VideoPlayerOverlay = ({ tutorial, onClose, onSmartAnalyze }: { tutorial: Tutorial, onClose: () => void, onSmartAnalyze: (t: Tutorial) => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const prog = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(prog || 0);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[5000] bg-black/95 backdrop-blur-sm flex flex-col justify-center items-center p-4"
    >
      <button onClick={onClose} className="absolute top-6 right-6 z-20 p-2 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20">
        <X className="w-8 h-8" />
      </button>
      
      <div className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
         {tutorial.videoUrl ? (
           <video 
             ref={videoRef}
             src={tutorial.videoUrl}
             className="w-full h-full object-contain"
             autoPlay
             playsInline
             controls={false} 
             onTimeUpdate={handleTimeUpdate}
             onEnded={() => setIsPlaying(false)}
           />
         ) : (
            <div className="w-full h-full flex items-center justify-center text-white/50">
               <AlertTriangle className="w-12 h-12 mb-2" />
               <p>Video source unavailable</p>
            </div>
         )}

         {/* Controls Overlay */}
         <div className="absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-t from-black/90 via-transparent to-black/60 opacity-0 hover:opacity-100 transition-opacity duration-300 group">
            <div className="flex justify-between items-start">
               <div>
                 <h2 className="text-xl md:text-3xl font-bold font-heading text-white drop-shadow-md">{tutorial.title}</h2>
                 <span className="text-xs md:text-sm text-[#4fb7b3] uppercase tracking-wider font-mono">{tutorial.category}</span>
               </div>
               <button 
                 onClick={() => onSmartAnalyze(tutorial)}
                 className="flex items-center gap-2 bg-purple-600/90 hover:bg-purple-500 text-white px-4 py-2 rounded-full font-bold text-xs md:text-sm shadow-lg shadow-purple-600/30 transition-all border border-purple-400/30"
               >
                 <BrainCircuit className="w-4 h-4" /> Smart Analysis
               </button>
            </div>

            <div className="space-y-4">
               <div className="flex items-center justify-center">
                  <button onClick={togglePlay} className="p-4 md:p-6 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all transform hover:scale-110">
                     {isPlaying ? <Pause className="w-8 h-8 md:w-12 md:h-12 fill-white text-white" /> : <Play className="w-8 h-8 md:w-12 md:h-12 fill-white text-white pl-1" />}
                  </button>
               </div>
               
               <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden cursor-pointer" onClick={(e) => {
                 if(videoRef.current) {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const pos = (e.clientX - rect.left) / rect.width;
                   videoRef.current.currentTime = pos * videoRef.current.duration;
                 }
               }}>
                  <div className="h-full bg-[#4fb7b3]" style={{ width: `${progress}%` }} />
               </div>
            </div>
         </div>
      </div>
      
      <div className="mt-6 max-w-2xl text-center text-white/60 text-sm">
        <p>Tap the screen or hover to access playback controls and AI analysis.</p>
      </div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('splash');
  const [previousScreen, setPreviousScreen] = useState<Screen>('home');
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [activeTutorial, setActiveTutorial] = useState<Tutorial | null>(null);
  const [fakeShutdownMode, setFakeShutdownMode] = useState(false);
  
  // Settings State
  const [settings, setSettings] = useState({
    voiceActivation: false,
    locationTracking: true,
    autoRecord: true,
    pushNotifications: true,
    thinkingMode: true,
  });

  // Discover / Tutorial State
  const [discoverTab, setDiscoverTab] = useState<'intel' | 'vault'>('intel');
  const [discoverSearch, setDiscoverSearch] = useState('');
  const [newsFeed, setNewsFeed] = useState<DiscoverItem[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [newsRegion, setNewsRegion] = useState<'India' | 'Global'>('India');
  
  // Video Analysis State (Integrated into Monitor)
  const [analyzeVideoFile, setAnalyzeVideoFile] = useState<File | null>(null);
  const [analyzeVideoPrompt, setAnalyzeVideoPrompt] = useState('');
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState(false);
  const [videoAnalysisResult, setVideoAnalysisResult] = useState<string | null>(null);
  const [showVideoAnalysis, setShowVideoAnalysis] = useState(false);

  // Evidence Recording State
  const [isRecordingEvidence, setIsRecordingEvidence] = useState(false);
  const [evidenceProgress, setEvidenceProgress] = useState(0);

  // SOS Auto-States
  const [sosStatus, setSosStatus] = useState({ location: false, video: false, audio: false });

  // Siren Audio State
  const [isSirenPlaying, setIsSirenPlaying] = useState(false);
  const sirenContextRef = useRef<AudioContext | null>(null);
  const sirenOscillatorRef = useRef<OscillatorNode | null>(null);
  const sirenGainRef = useRef<GainNode | null>(null);
  const sirenLfoRef = useRef<OscillatorNode | null>(null);

  // Hardware State
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Location State
  const [userLocation, setUserLocation] = useState<GeoLocation | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(0);
  const [locationStatus, setLocationStatus] = useState<'searching' | 'locked' | 'error'>('searching');
  const [preciseLocationText, setPreciseLocationText] = useState<string>('Identifying Location...');
  const [safetyContext, setSafetyContext] = useState<string>('Scanning area safety...');

  // Map State
  const mapRef = useRef<any>(null); // Leaflet Map instance
  const userMarkerRef = useRef<any>(null); // Reference to user marker
  const accuracyCircleRef = useRef<any>(null); // Reference to accuracy circle
  const searchMarkerRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null); // Reference to tile layer to swap
  const osmbRef = useRef<any>(null); // Reference to OSMBuildings instance
  const hasCenteredRef = useRef(false); 
  const placeMarkersRef = useRef<any[]>([]); // Store markers to clear them later
  
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeLayer, setActiveLayer] = useState<MapLayer>('googleStreet'); // Default to Google Street
  const [showLayers, setShowLayers] = useState(false);
  const [is3DEnabled, setIs3DEnabled] = useState(false);

  const [mapPlaces, setMapPlaces] = useState<MapPlace[]>([]);

  // AI State
  const [dailyTip, setDailyTip] = useState<string>("Loading safety tip...");
  const [chatInitialInput, setChatInitialInput] = useState<string>('');
  
  // MONITOR STATE
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [monitorAnalysis, setMonitorAnalysis] = useState<string | null>(null);
  const [isAnalyzingThreat, setIsAnalyzingThreat] = useState(false);
  const monitorCanvasRef = useRef<HTMLCanvasElement>(null);

  // Profile / Contacts State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Sarah',
    phone: 'No Connection',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop'
  });

  const [greeting, setGreeting] = useState('');

  const [contacts, setContacts] = useState<EmergencyContact[]>([
     { id: '1', name: "City Police", number: "100", type: "Authority" }
  ]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', number: '', type: 'Family' });

  // Auth State
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [authForm, setAuthForm] = useState({ name: '', phone: '', password: '', guardianName: '', guardianPhone: '' });
  const [isAuthenticating, setIsAuthenticating] = useState(false);


  // Simulate splash screen delay
  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('onboarding'), 4000); 
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // Set Greeting based on time
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Fetch Fast AI Tip on Home Load
  useEffect(() => {
    if (screen === 'home') {
      getFastSafetyTip().then(setDailyTip);
    }
  }, [screen]);

  // Voice Activation Logic
  useEffect(() => {
    let recognition: any;
    let isMounted = true;

    if (settings.voiceActivation) {
       // Support for both standard and webkit-prefixed APIs
       const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
       
       if (SpeechRecognition) {
           recognition = new SpeechRecognition();
           recognition.continuous = true; // Keep listening
           recognition.interimResults = false; // Only final results
           recognition.lang = 'en-US';

           recognition.onstart = () => console.log("Voice Command Active: Listening...");
           
           recognition.onresult = (event: any) => {
              // Iterate over results to ensure we don't miss any phrases
              for (let i = event.resultIndex; i < event.results.length; ++i) {
                  if (event.results[i].isFinal) {
                      const text = event.results[i][0].transcript.toLowerCase();
                      console.log("Voice Heard:", text);
                      
                      // Trigger phrases
                      if (text.includes('help raksha') || text.includes('help me') || text.includes('save me')) {
                         setSosActive(true);
                      }
                  }
              }
           };

           recognition.onerror = (e: any) => {
               // STRICT FILTERING: Chrome throws 'no-speech' constantly in continuous mode. 
               // This is normal, not an error.
               const errorMsg = e.error || String(e);
               if (errorMsg === 'no-speech') {
                   return; 
               }
               console.warn("Speech Recognition Status:", errorMsg);
           };

           // Robust restart mechanism
           recognition.onend = () => {
               if (isMounted && settings.voiceActivation) {
                   // console.log("Voice service paused, restarting...");
                   try {
                       recognition.start();
                   } catch (e) {
                       // console.error("Failed to restart voice service", e);
                   }
               }
           };

           try {
             recognition.start();
           } catch(e) { 
               console.error("Voice start failed", e); 
           }
       } else {
           console.warn("Speech Recognition API not available.");
       }
    }

    return () => {
       isMounted = false;
       if (recognition) {
           recognition.onend = null; // Important: Prevent auto-restart loop on unmount
           recognition.stop();
       }
    };
  }, [settings.voiceActivation]);

  // NEWS: Fetch on load or tab change or region change
  useEffect(() => {
    if (screen === 'discover' && discoverTab === 'intel') {
       loadNews();
    }
  }, [screen, discoverTab, newsRegion]);

  const loadNews = async () => {
     setIsLoadingNews(true);
     setNewsFeed([]); // Clear current to show loading state specifically for region switch
     
     // Fetch based on region
     const liveNews = await fetchSafetyNews(newsRegion);
     
     if (liveNews.length > 0) {
        setNewsFeed(liveNews);
     } else {
        // Shuffle fallback for randomness
        const shuffled = [...DISCOVER_ITEMS_FALLBACK].sort(() => 0.5 - Math.random());
        setNewsFeed(shuffled);
     }
     
     setIsLoadingNews(false);
  };
  
  const handleNewsClick = (item: DiscoverItem) => {
      if (item.url) {
          window.open(item.url, '_blank');
      } else {
          // Fallback search
          window.open(`https://www.google.com/search?q=${encodeURIComponent(item.title)}`, '_blank');
      }
  };

  const handleDiscoverSearch = () => {
      if (!discoverSearch.trim()) return;
      
      // Navigate to Chat to ask Raksha AI for a smart result
      setChatInitialInput(discoverSearch);
      setPreviousScreen(screen); 
      setScreen('chat');
      setDiscoverSearch('');
  };

  const handleTutorialSmartAnalysis = (tutorial: Tutorial) => {
    setChatInitialInput(`I'm watching the "${tutorial.title}" safety tutorial. Can you explain the key steps in detail and why they are important?`);
    setPreviousScreen(screen);
    setActiveTutorial(null); // Close video
    setScreen('chat');
  };

  // VIDEO ANALYSIS HANDLERS
  const handleAnalyzeVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) {
          setAnalyzeVideoFile(e.target.files[0]);
      }
  };

  const handleAnalyzeVideo = async () => {
      if (!analyzeVideoFile) return;
      setIsAnalyzingVideo(true);
      try {
          const result = await analyzeVideoContent(analyzeVideoFile, analyzeVideoPrompt);
          setVideoAnalysisResult(result);
      } catch (e) {
          console.error(e);
          setVideoAnalysisResult("Failed to analyze video.");
      } finally {
          setIsAnalyzingVideo(false);
      }
  };

  // SOS Countdown Logic
  useEffect(() => {
    let interval: any;
    if (sosActive && sosCountdown > 0) {
      interval = setInterval(() => {
        setSosCountdown((prev) => prev - 1);
      }, 1000);
    } else if (sosActive && sosCountdown === 0) {
      // SOS Triggered
      setSosActive(false); // Reset trigger state
      setScreen('sos-active');
      handleAutoSOS(); // Automatic activation
    }
    return () => clearInterval(interval);
  }, [sosActive, sosCountdown]);

  const handleAutoSOS = () => {
      // Direct activation of all features
      setSosStatus({ location: true, video: true, audio: true });
      
      // Auto Record Evidence if setting is enabled
      if (settings.autoRecord) {
         // Using a timeout to ensure component mounts if navigating to sos-active
         setTimeout(() => {
            handleRecordEvidence();
         }, 500);
      }
  };

  const handleIamSafe = () => {
      setSosStatus({ location: false, video: false, audio: false });
      setScreen('home');
      setSosCountdown(5); // Reset
      setFakeShutdownMode(false);
  };

  // Camera Lifecycle
  useEffect(() => {
    let activeStream: MediaStream | null = null;

    if (screen === 'sos-active' || screen === 'monitor') {
      startCamera();
    } 

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
      setCameraStream(null);
    };
  }, [screen]);

  const startCamera = async () => {
    setCameraError(false);
    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, // Back camera for monitor
        audio: false 
      });
      setCameraStream(stream);
    } catch (err) {
      console.error("Camera permission failed", err);
      setCameraStream(null);
      setCameraError(true);
    }
  };

  // Video Element Binding
  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream, screen]);

  // --- MONITOR: POSE DETECTION SIMULATION ---
  useEffect(() => {
      if (screen === 'monitor' && monitorCanvasRef.current && !cameraError && !showVideoAnalysis) {
          const canvas = monitorCanvasRef.current;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          let animationFrame: number;

          const draw = () => {
              if (!canvas) return;
              canvas.width = canvas.clientWidth;
              canvas.height = canvas.clientHeight;
              const w = canvas.width;
              const h = canvas.height;

              ctx.clearRect(0, 0, w, h);
              
              // Simulate Pose Skeleton
              const t = Date.now() * 0.002;
              const centerX = w / 2;
              const centerY = h / 2;

              // Mock points
              const head = { x: centerX, y: centerY - 100 + Math.sin(t)*5 };
              const shoulderL = { x: centerX - 60, y: centerY - 50 + Math.cos(t)*3 };
              const shoulderR = { x: centerX + 60, y: centerY - 50 + Math.cos(t+1)*3 };
              const elbowL = { x: centerX - 80, y: centerY + 20 + Math.sin(t*1.5)*5 };
              const elbowR = { x: centerX + 80, y: centerY + 20 + Math.cos(t*1.5)*5 };
              
              ctx.strokeStyle = "#a8fbd3";
              ctx.lineWidth = 2;
              ctx.shadowBlur = 10;
              ctx.shadowColor = "#a8fbd3";

              // Connect
              ctx.beginPath();
              ctx.moveTo(head.x, head.y);
              ctx.lineTo(centerX, centerY - 50); // Neck
              ctx.lineTo(shoulderL.x, shoulderL.y);
              ctx.lineTo(elbowL.x, elbowL.y);
              ctx.moveTo(centerX, centerY - 50);
              ctx.lineTo(shoulderR.x, shoulderR.y);
              ctx.lineTo(elbowR.x, elbowR.y);
              ctx.stroke();

              // Points
              [head, shoulderL, shoulderR, elbowL, elbowR].forEach(p => {
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                  ctx.fillStyle = "#fff";
                  ctx.fill();
              });

              // Bounding Box
              ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
              ctx.lineWidth = 1;
              ctx.strokeRect(centerX - 120, centerY - 150, 240, 300);

              // Corner brackets
              const bS = 20; // bracket size
              ctx.strokeStyle = "#4fb7b3";
              ctx.lineWidth = 3;
              
              // TL
              ctx.beginPath(); ctx.moveTo(centerX - 120, centerY - 150 + bS); ctx.lineTo(centerX - 120, centerY - 150); ctx.lineTo(centerX - 120 + bS, centerY - 150); ctx.stroke();
              // TR
              ctx.beginPath(); ctx.moveTo(centerX + 120, centerY - 150 + bS); ctx.lineTo(centerX + 120, centerY - 150); ctx.lineTo(centerX + 120 - bS, centerY - 150); ctx.stroke();
              // BL
              ctx.beginPath(); ctx.moveTo(centerX - 120, centerY + 150 - bS); ctx.lineTo(centerX - 120, centerY + 150); ctx.lineTo(centerX - 120 + bS, centerY + 150); ctx.stroke();
              // BR
              ctx.beginPath(); ctx.moveTo(centerX + 120, centerY + 150 - bS); ctx.lineTo(centerX + 120, centerY + 150); ctx.lineTo(centerX + 120 - bS, centerY + 150); ctx.stroke();


              animationFrame = requestAnimationFrame(draw);
          };

          draw();
          return () => cancelAnimationFrame(animationFrame);
      }
  }, [screen, cameraError, showVideoAnalysis]);

  const handleMonitorAnalyze = async () => {
      if (!videoRef.current) return;
      setIsAnalyzingThreat(true);
      setMonitorAnalysis(null);

      try {
        // Capture Frame
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0);
            const base64 = canvas.toDataURL('image/jpeg', 0.8);
            
            // Send to Gemini 3 Pro
            const result = await analyzeVisualThreat(base64);
            setMonitorAnalysis(result);
        }
      } catch (e) {
         console.error("Analysis Failed", e);
         setMonitorAnalysis("Failed to analyze image.");
      }
      setIsAnalyzingThreat(false);
  };
  
  const handleRecordEvidence = () => {
      if (isRecordingEvidence) return;
      setIsRecordingEvidence(true);
      setEvidenceProgress(0);
      
      const interval = setInterval(() => {
          setEvidenceProgress(prev => {
              if (prev >= 100) {
                  clearInterval(interval);
                  setIsRecordingEvidence(false);
                  // Trigger success toast logic here if needed, for now just reset
                  return 0;
              }
              return prev + 2; // Approx 2.5 seconds
          });
      }, 50);
  };


  // Siren Audio Cleanup
  useEffect(() => {
    return () => {
      if (sirenContextRef.current) {
        sirenContextRef.current.close();
      }
    };
  }, []);

  // --- SIREN HANDLER ---
  const toggleSiren = () => {
    if (isSirenPlaying) {
        // Stop Siren
        if (sirenOscillatorRef.current) {
            try {
              sirenOscillatorRef.current.stop();
              sirenOscillatorRef.current.disconnect();
            } catch(e) {}
        }
        if (sirenLfoRef.current) {
            try {
              sirenLfoRef.current.stop();
              sirenLfoRef.current.disconnect();
            } catch(e) {}
        }
        setIsSirenPlaying(false);
    } else {
        // Start Siren
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        
        let ctx = sirenContextRef.current;
        if (!ctx) {
            ctx = new AudioContext();
            sirenContextRef.current = ctx;
        }

        // Resume if suspended (browser requirement after user gesture)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        // Siren Logic: Sawtooth wave modulated by a sine wave (LFO)
        osc.type = 'sawtooth';
        osc.frequency.value = 600; // Base frequency

        lfo.type = 'square'; // Harsh modulation for alarm
        lfo.frequency.value = 4; // Speed of wail
        
        lfoGain.gain.value = 200; // Depth of pitch change

        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        gain.gain.value = 0.8; // Volume

        osc.start();
        lfo.start();

        sirenOscillatorRef.current = osc;
        sirenLfoRef.current = lfo;
        sirenGainRef.current = gain;
        
        setIsSirenPlaying(true);
    }
  };

  // --- AUTH HANDLERS ---
  const handleAuthSubmit = () => {
    if (!authForm.phone || !authForm.password) return; // Basic validation
    if (authMode === 'signup' && !authForm.name) return;

    setIsAuthenticating(true);

    // Simulate API Call / Biometric Scan delay
    setTimeout(() => {
        // Set User Profile
        setUserProfile(prev => ({
            ...prev,
            name: authForm.name || "Unknown User",
            phone: authForm.phone,
        }));

        // If Signup, add the Guardian automatically
        if (authMode === 'signup' && authForm.guardianName && authForm.guardianPhone) {
            setContacts(prev => [
                ...prev,
                {
                    id: Date.now().toString(),
                    name: authForm.guardianName,
                    number: authForm.guardianPhone,
                    type: 'Family'
                }
            ]);
        }

        setIsAuthenticating(false);
        setScreen('home');
    }, 2500); 
  };

  // --- DYNAMIC MOCK PLACES GENERATOR ---
  const generateMockPlaces = (lat: number, lng: number) => {
      const newPlaces: MapPlace[] = [
          { 
              id: 'h1', 
              name: 'City General Hospital', 
              type: 'hospital', 
              lat: lat + 0.005, 
              lng: lng + 0.005, 
              address: 'Emergency Ward, Main St', 
              rating: 4.5, 
              distance: '0.8 km' 
          },
          { 
              id: 'p1', 
              name: 'Central Police Station', 
              type: 'police', 
              lat: lat - 0.004, 
              lng: lng - 0.002, 
              address: 'Patrol Unit HQ', 
              rating: 4.8, 
              distance: '0.6 km' 
          },
          { 
              id: 's1', 
              name: 'Metro Safe Zone', 
              type: 'safe_zone', 
              lat: lat + 0.002, 
              lng: lng - 0.006, 
              address: 'Public Transit Security Point', 
              rating: 5.0, 
              distance: '0.4 km' 
          },
      ];
      setMapPlaces(newPlaces);
  };

  // --- ROBUST GEOLOCATION TRACKING ---
  useEffect(() => {
    let watchId: number;

    // Initial fetch to speed up UI
    if (navigator.geolocation && !userLocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => handleSuccess(pos), 
            (err) => console.warn("Quick fix failed", err),
            { enableHighAccuracy: false, timeout: 5000 }
        );
    }

    const handleSuccess = async (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = position.coords;
      
      if (!userLocation) {
          generateMockPlaces(latitude, longitude);
      }
      
      const shouldFetchContext = !userLocation || 
                               (Math.abs(userLocation.lat - latitude) > 0.0005) || 
                               preciseLocationText === 'Identifying Location...' ||
                               preciseLocationText === 'Location Unavailable';

      setUserLocation({ lat: latitude, lng: longitude });
      setGpsAccuracy(accuracy);
      setLocationStatus('locked');

      // Fetch Precise Location Context using Gemini 3 Pro + Nominatim Fallback
      if (shouldFetchContext) {
          // 1. Instant OpenStreetMap address for UI
          const basicAddress = await getAddressFromCoords(latitude, longitude);
          setPreciseLocationText(basicAddress);

          // 2. AI Safety Context (Parallel)
          try {
             const contextResult = await getPreciseLocationContext(latitude, longitude);
             let addr = basicAddress;
             let context = "";
             
             if (contextResult && contextResult.includes('|')) {
                 const parts = contextResult.split('|');
                 // Only overwrite address if AI gives something more specific than general area
                 if (parts[0].trim().length > 5) addr = parts[0].trim();
                 context = parts[1].trim();
             } else {
                 context = contextResult || "Safety protocols active.";
             }
             
             setPreciseLocationText(addr);
             setSafetyContext(context);
          } catch(e) {
             setSafetyContext("Monitoring area.");
          }
      }

      // Safe Marker Updates (Only if map is active and initialized)
      if (mapRef.current) {
         const L = (window as any).L;
         if (L) {
            const newLatLng = new L.LatLng(latitude, longitude);
            
            if (userMarkerRef.current) {
                userMarkerRef.current.setLatLng(newLatLng);
            } else {
                createUserMarker(mapRef.current, latitude, longitude);
            }
            
            if (accuracyCircleRef.current) {
                accuracyCircleRef.current.setLatLng(newLatLng);
                accuracyCircleRef.current.setRadius(accuracy);
            } else {
                try {
                    accuracyCircleRef.current = L.circle([latitude, longitude], {
                        radius: accuracy,
                        color: '#4fb7b3',
                        fillColor: '#4fb7b3',
                        fillOpacity: 0.1,
                        weight: 1
                    }).addTo(mapRef.current);
                } catch(e) { console.warn("Circle creation failed", e); }
            }

            // Only auto-center once per session to avoid annoying user while panning
            if (!hasCenteredRef.current) {
                mapRef.current.flyTo([latitude, longitude], 18, { animate: true, duration: 1.5 });
                hasCenteredRef.current = true;
            }
         }
      }
    };

    const handleError = (error: GeolocationPositionError) => {
      console.warn("GPS Error:", error.message);
      if (!userLocation) {
          setLocationStatus('error');
          setPreciseLocationText("Location Signal Weak");
          setSafetyContext("Using approximate tracking.");
      }
    };

    // Watch position on relevant screens
    if (navigator.geolocation) {
       // Always watch to keep home updated
        watchId = navigator.geolocation.watchPosition(
          handleSuccess,
          handleError,
          { 
            enableHighAccuracy: true, 
            maximumAge: 5000, 
            timeout: 15000 
          }
        );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [screen]); // Re-bind on screen change to ensure refs are fresh if needed

  const createUserMarker = (map: any, lat: number, lng: number) => {
      const L = (window as any).L;
      if (!L) return;

      const userIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="position:relative; width:24px; height:24px;">
                  <div style="position:absolute; top:-12px; left:-12px; width:48px; height:48px; background:rgba(79, 183, 179, 0.3); border-radius:50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                  <div style="position:absolute; top:0; left:0; width:24px; height:24px; background:#4fb7b3; border:3px solid white; border-radius:50%; box-shadow: 0 0 15px #4fb7b3;"></div>
                 </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
      });

      const marker = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
      userMarkerRef.current = marker;
  };

  const handleLocateMe = () => {
      if (mapRef.current && userLocation) {
          mapRef.current.flyTo([userLocation.lat, userLocation.lng], 18, { animate: true, duration: 1 });
          hasCenteredRef.current = true;
      }
  };

  // --- LEAFLET MAP INITIALIZATION & CLEANUP ---
  useEffect(() => {
    if (screen === 'map') {
      hasCenteredRef.current = false;
      let mapInstance: any = null;

      const timer = setTimeout(() => {
        const mapContainer = document.getElementById('leaflet-map');
        const L = (window as any).L;
        
        // Safety checks to prevent crashes
        if (!L || !mapContainer) return;
        if (mapRef.current) return; // Prevent double init

        try {
            const initialLat = userLocation?.lat || 20.5937; 
            const initialLng = userLocation?.lng || 78.9629;
            const initialZoom = userLocation ? 16 : 5;

            mapInstance = L.map('leaflet-map', {
              zoomControl: false,
              attributionControl: false
            }).setView([initialLat, initialLng], initialZoom);
            
            mapRef.current = mapInstance;
            addTileLayer(mapInstance, activeLayer);

            if (userLocation) {
                createUserMarker(mapInstance, userLocation.lat, userLocation.lng);
                // Center immediately
                mapInstance.setView([userLocation.lat, userLocation.lng], 18);
                hasCenteredRef.current = true;
            }

            if (mapPlaces.length > 0) {
                renderMapPlaces(mapInstance, mapPlaces);
            }
            
            if (!document.getElementById('ping-style')) {
              const style = document.createElement('style');
              style.id = 'ping-style';
              style.innerHTML = `@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }`;
              document.head.appendChild(style);
            }
        } catch (error) {
            console.error("Map Initialization Error:", error);
        }

      }, 100);

      // Robust Cleanup Function for Map Screen
      return () => {
         clearTimeout(timer);
         if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
            userMarkerRef.current = null;
            tileLayerRef.current = null;
            placeMarkersRef.current = [];
            
            // Clean up 3D buildings if active
            if (osmbRef.current) {
               try { osmbRef.current.destroy(); } catch(e) {}
               osmbRef.current = null;
            }
         }
      };
    }
  }, [screen]);

  // Safe Marker Update
  useEffect(() => {
      if (mapRef.current && mapPlaces.length > 0) {
          renderMapPlaces(mapRef.current, mapPlaces);
      }
  }, [mapPlaces]);

  useEffect(() => {
     if (mapRef.current) {
        addTileLayer(mapRef.current, activeLayer);
     }
  }, [activeLayer]);

  const addTileLayer = (map: any, layerType: MapLayer) => {
     const L = (window as any).L;
     if (!L) return;

     if (tileLayerRef.current) {
         try { map.removeLayer(tileLayerRef.current); } catch(e) {}
     }

     let url = '';
     let subdomains = ['a','b','c'];
     // Google Map Tile Servers (mt0, mt1, mt2, mt3)
     const googleSubdomains = ['mt0', 'mt1', 'mt2', 'mt3'];

     switch(layerType) {
        case 'light':
            url = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
            break;
        case 'googleStreet':
            url = 'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
            subdomains = googleSubdomains;
            break;
        case 'googleHybrid':
            url = 'http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}';
            subdomains = googleSubdomains;
            break;
        case 'googleSat':
            url = 'http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}';
            subdomains = googleSubdomains;
            break;
        case 'googleTerrain':
            url = 'http://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}';
            subdomains = googleSubdomains;
            break;
        case 'dark':
        default:
            url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
            break;
     }

     try {
         tileLayerRef.current = L.tileLayer(url, {
             maxZoom: 20,
             subdomains: subdomains
         }).addTo(map);
     } catch(e) { console.error("Tile layer error", e); }
  };

  const renderMapPlaces = (map: any, places: MapPlace[]) => {
      const L = (window as any).L;
      if (!L) return;

      placeMarkersRef.current.forEach(m => { try { map.removeLayer(m); } catch(e) {} });
      placeMarkersRef.current = [];

      places.forEach(place => {
          let color = '#ffffff';
          if (place.type === 'hospital') color = '#ef4444';
          if (place.type === 'police') color = '#3b82f6';
          if (place.type === 'safe_zone') color = '#10b981';

          const iconHtml = `
            <div style="display:flex; align-items:center; justify-content:center; width:36px; height:36px; background:rgba(0,0,0,0.7); border:1px solid ${color}; border-radius:50%; backdrop-filter:blur(4px);">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                 ${place.type === 'hospital' ? '<path d="M12 6v12m6-6H6"/>' : 
                   place.type === 'police' ? '<path d="M12 2l8 4-8 16-8-16 8-4z"/>' : 
                   '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'}
               </svg>
            </div>
          `;

          const icon = L.divIcon({
              className: 'custom-div-icon',
              html: iconHtml,
              iconSize: [36, 36],
              iconAnchor: [18, 18]
          });

          const marker = L.marker([place.lat, place.lng], { icon })
            .addTo(map)
            .on('click', () => {
                setSelectedPlace(place);
                setScreen('map'); 
            });
          
          placeMarkersRef.current.push(marker);
      });
  };

  return (
    <>
      <FluidBackground />
      <CustomCursor />

      {/* SOS Overlay - Persistent if active */}
      <AnimatePresence>
        {sosActive && (
           <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
             className="fixed inset-0 z-[9999] bg-red-600 flex flex-col items-center justify-center text-white"
           >
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-50 mix-blend-overlay"></div>
              <motion.div 
                 animate={{ scale: [1, 1.2, 1] }}
                 transition={{ duration: 0.5, repeat: Infinity }}
                 className="text-9xl font-black mb-8"
              >
                 {sosCountdown}
              </motion.div>
              <h1 className="text-4xl font-bold uppercase tracking-widest mb-12">Distress Signal</h1>
              <button 
                 onClick={() => setSosActive(false)}
                 className="px-8 py-3 bg-white text-red-600 font-bold rounded-full text-lg hover:bg-gray-100"
              >
                 CANCEL SIGNAL
              </button>
           </motion.div>
        )}
      </AnimatePresence>

      {/* FAKE SHUTDOWN OVERLAY - SIMULATE POWER OFF */}
      {fakeShutdownMode && (
         <div 
            className="fixed inset-0 bg-black z-[10000] cursor-none"
            onDoubleClick={() => setFakeShutdownMode(false)}
         >
             {/* Empty black screen to simulate off state */}
             {/* Hidden exit mechanism: Double Click anywhere */}
         </div>
      )}

      {/* --- RENDER SCREENS --- */}
      <div className="relative z-10 h-full flex flex-col max-w-md mx-auto bg-black/20 shadow-2xl overflow-hidden md:max-w-full md:bg-transparent">
        
        {/* Top Bar (Hidden on Splash/Onboarding/Map Fullscreen) */}
        {screen !== 'splash' && screen !== 'onboarding' && screen !== 'sos-active' && screen !== 'signup' && (
           <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 pointer-events-none">
               <div className="pointer-events-auto flex items-center gap-2">
                  {screen !== 'home' && (
                    <button onClick={() => setScreen('home')} className="p-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-white">
                       <ChevronLeft className="w-5 h-5" />
                    </button>
                  )}
                  <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                     <div className={`w-2 h-2 rounded-full ${locationStatus === 'locked' ? 'bg-[#a8fbd3]' : 'bg-yellow-500 animate-pulse'}`}></div>
                     <span className="text-[10px] font-mono uppercase tracking-widest text-white/80">
                        {locationStatus === 'locked' ? `GPS LOCKED (±${Math.round(gpsAccuracy)}m)` : 'SEARCHING...'}
                     </span>
                  </div>
               </div>

               <div className="pointer-events-auto flex gap-3">
                  <button onClick={() => setScreen('settings')} className="p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white hover:bg-white/10">
                     <Settings className="w-5 h-5" />
                  </button>
                  <button onClick={() => setScreen('profile')} className="w-10 h-10 rounded-full overflow-hidden border border-white/20">
                     <img src={userProfile.photoUrl} className="w-full h-full object-cover" alt="Profile" />
                  </button>
               </div>
           </div>
        )}

        {/* SPLASH SCREEN */}
        {screen === 'splash' && (
          <div className="h-full flex flex-col items-center justify-center relative">
             <RakshaLogo />
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 1 }}
               className="mt-8 text-center"
             >
                <h1 className="text-5xl font-heading font-bold tracking-tighter mb-2">
                   RAKSHA <span className="text-[#ff9a9e]">NETRA</span>
                </h1>
                <p className="text-sm font-mono text-white/60 tracking-[0.2em] uppercase">AI Powered Guardian</p>
             </motion.div>
          </div>
        )}

        {/* ONBOARDING */}
        {screen === 'onboarding' && (
           <div className="h-full flex flex-col p-8 justify-end pb-20 relative">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 pointer-events-none" />
              <motion.div 
                 initial={{ opacity: 0, x: -50 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="relative z-10"
              >
                 <h1 className="text-6xl font-heading font-bold leading-[0.9] mb-6">
                    FEAR <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a8fbd3] to-[#4fb7b3]">LESS.</span>
                 </h1>
                 <p className="text-gray-300 text-lg mb-8 max-w-xs leading-relaxed">
                    Advanced threat detection, autonomous SOS, and real-time legal intelligence.
                 </p>
                 
                 <button 
                   onClick={() => setScreen('signup')}
                   className="group flex items-center gap-4 bg-white text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-[#a8fbd3] transition-colors"
                 >
                    INITIALIZE SYSTEM <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                 </button>
              </motion.div>
           </div>
        )}

        {/* AUTH / SIGNUP */}
        {screen === 'signup' && (
            <div className="h-full flex flex-col justify-center p-8 relative">
               <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
                   <RakshaLogo />
               </div>
               
               <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
                  <h2 className="text-3xl font-heading font-bold mb-2">{authMode === 'signup' ? 'New Identity' : 'Welcome Back'}</h2>
                  <p className="text-white/50 mb-8 text-sm">Secure Connection Protocol</p>
                  
                  <div className="space-y-4">
                      {authMode === 'signup' && (
                        <div className="space-y-1">
                           <label className="text-xs uppercase font-bold text-white/70 ml-2">Full Name</label>
                           <input 
                              type="text" 
                              value={authForm.name}
                              onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#a8fbd3] focus:outline-none transition-colors"
                           />
                        </div>
                      )}
                      <div className="space-y-1">
                           <label className="text-xs uppercase font-bold text-white/70 ml-2">Mobile Number</label>
                           <input 
                              type="tel" 
                              value={authForm.phone}
                              onChange={(e) => setAuthForm({...authForm, phone: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#a8fbd3] focus:outline-none transition-colors"
                           />
                      </div>
                      <div className="space-y-1">
                           <label className="text-xs uppercase font-bold text-white/70 ml-2">Secure Pin</label>
                           <input 
                              type="password" 
                              value={authForm.password}
                              onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#a8fbd3] focus:outline-none transition-colors"
                           />
                      </div>

                      {authMode === 'signup' && (
                         <>
                           <div className="pt-4 border-t border-white/10">
                              <p className="text-xs text-[#a8fbd3] mb-4 uppercase tracking-widest font-bold">Primary Guardian Contact</p>
                              <div className="space-y-1 mb-2">
                                 <label className="text-xs uppercase font-bold text-white/70 ml-2">Guardian Name</label>
                                 <input 
                                    type="text" 
                                    value={authForm.guardianName}
                                    onChange={(e) => setAuthForm({...authForm, guardianName: e.target.value})}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#a8fbd3] focus:outline-none transition-colors"
                                 />
                              </div>
                              <div className="space-y-1">
                                 <label className="text-xs uppercase font-bold text-white/70 ml-2">Guardian Phone</label>
                                 <input 
                                    type="tel" 
                                    value={authForm.guardianPhone}
                                    onChange={(e) => setAuthForm({...authForm, guardianPhone: e.target.value})}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#a8fbd3] focus:outline-none transition-colors"
                                 />
                              </div>
                           </div>
                         </>
                      )}

                      <button 
                        onClick={handleAuthSubmit}
                        disabled={isAuthenticating}
                        className="w-full mt-6 bg-[#4fb7b3] text-black font-bold py-4 rounded-xl hover:bg-[#a8fbd3] transition-colors flex justify-center items-center gap-2"
                      >
                        {isAuthenticating ? <Loader2 className="animate-spin" /> : (authMode === 'signup' ? 'REGISTER' : 'LOGIN')}
                      </button>
                  </div>

                  <div className="mt-6 text-center">
                     <button 
                       onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')}
                       className="text-xs text-white/60 hover:text-white underline"
                     >
                        {authMode === 'signup' ? 'Already have an ID? Access Login' : 'New User? Create Identity'}
                     </button>
                  </div>
               </div>
            </div>
        )}

        {/* HOME DASHBOARD */}
        {screen === 'home' && (
          <div className="h-full overflow-y-auto pb-24 pt-20 px-4">
             
             {/* USER GREETING & LOCATION HEADER */}
             <div className="mb-6">
                 <h2 className="text-lg text-white/60">{greeting},</h2>
                 <GradientText text={userProfile.name} className="text-4xl" />
                 
                 <motion.div 
                   initial={{ opacity: 0, x: -10 }}
                   animate={{ opacity: 1, x: 0 }}
                   className="mt-4 bg-white/5 border border-white/10 rounded-2xl p-4 flex items-start gap-3 backdrop-blur-md"
                 >
                    <div className="bg-[#4fb7b3]/20 p-2 rounded-full mt-0.5">
                       <MapPin className="w-5 h-5 text-[#4fb7b3]" />
                    </div>
                    <div>
                       <h3 className="font-bold text-sm text-white mb-1">Current Location (Verified)</h3>
                       <p className="text-xs text-white/80 leading-relaxed mb-1">{preciseLocationText}</p>
                       <p className="text-[10px] text-[#a8fbd3] uppercase font-bold tracking-wider">{safetyContext}</p>
                    </div>
                 </motion.div>
             </div>

             {/* AI STATUS CARD */}
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="bg-gradient-to-br from-black/60 to-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-3xl mb-6 relative overflow-hidden"
             >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#4fb7b3] blur-[60px] opacity-20 rounded-full pointer-events-none"></div>
                <div className="flex items-start justify-between mb-8">
                   <div>
                      <h2 className="text-white/50 text-xs font-mono uppercase tracking-widest mb-1">System Status</h2>
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                         <span className="font-bold text-lg">Active Monitoring</span>
                      </div>
                   </div>
                   <div className="p-3 bg-white/5 rounded-full border border-white/10">
                      <Shield className="w-6 h-6 text-[#a8fbd3]" />
                   </div>
                </div>
                
                <div className="space-y-3">
                   <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                      <Zap className="w-4 h-4 text-yellow-400" />
                      <p className="text-xs text-white/80 italic flex-1">"{dailyTip}"</p>
                   </div>
                   
                   {settings.voiceActivation && (
                     <div className="flex items-center gap-2 text-xs text-[#a8fbd3]">
                        <Mic className="w-3 h-3 animate-pulse" />
                        Listening for "Help Raksha"
                     </div>
                   )}
                </div>
             </motion.div>

             {/* BIG SOS BUTTON */}
             <div className="flex justify-center mb-8">
                <button 
                   onClick={() => setSosActive(true)}
                   className="group relative w-48 h-48 rounded-full flex items-center justify-center transition-transform active:scale-95"
                >
                   <div className="absolute inset-0 rounded-full bg-red-600 opacity-20 animate-ping group-hover:opacity-40 duration-1000"></div>
                   <div className="absolute inset-4 rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_0_40px_rgba(220,38,38,0.6)] flex items-center justify-center border-4 border-red-400/30">
                      <div className="text-center">
                         <h3 className="text-4xl font-black text-white tracking-tighter">SOS</h3>
                         <p className="text-xs font-bold text-red-200 uppercase tracking-widest mt-1">Tap for Help</p>
                      </div>
                   </div>
                </button>
             </div>

             {/* GRID MENU */}
             <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setScreen('map')} className="bg-black/40 border border-white/10 p-5 rounded-3xl hover:bg-white/5 transition-colors flex flex-col items-center gap-3 group">
                   <div className="p-3 rounded-full bg-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform">
                      <MapIcon className="w-6 h-6" />
                   </div>
                   <span className="font-bold text-sm">Safety Map</span>
                </button>

                <button onClick={() => setScreen('chat')} className="bg-black/40 border border-white/10 p-5 rounded-3xl hover:bg-white/5 transition-colors flex flex-col items-center gap-3 group">
                   <div className="p-3 rounded-full bg-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                      <MessageCircle className="w-6 h-6" />
                   </div>
                   <span className="font-bold text-sm">Raksha AI</span>
                </button>
                
                <button onClick={() => { setDiscoverTab('vault'); setScreen('discover'); }} className="bg-black/40 border border-white/10 p-5 rounded-3xl hover:bg-white/5 transition-colors flex flex-col items-center gap-3 group">
                   <div className="p-3 rounded-full bg-orange-500/20 text-orange-400 group-hover:scale-110 transition-transform">
                      <Lock className="w-6 h-6" />
                   </div>
                   <span className="font-bold text-sm">Safety Vault</span>
                </button>

                <button onClick={() => setScreen('monitor')} className="bg-black/40 border border-white/10 p-5 rounded-3xl hover:bg-white/5 transition-colors flex flex-col items-center gap-3 group">
                   <div className="p-3 rounded-full bg-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                      <Eye className="w-6 h-6" />
                   </div>
                   <span className="font-bold text-sm">Threat Monitor</span>
                </button>
             </div>

             {/* Quick Tools */}
             <div className="mt-6 flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                <button onClick={toggleSiren} className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${isSirenPlaying ? 'bg-red-600 text-white animate-pulse' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                   <Siren className="w-5 h-5" /> {isSirenPlaying ? 'STOP SIREN' : 'LOUD SIREN'}
                </button>
                <button onClick={() => {setDiscoverTab('intel'); setScreen('discover');}} className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/10 text-white font-bold whitespace-nowrap hover:bg-white/20 transition-all">
                   <Newspaper className="w-5 h-5" /> NEWS INTEL
                </button>
             </div>
          </div>
        )}

        {/* SETTINGS SCREEN */}
        {screen === 'settings' && (
           <div className="h-full bg-[#09090b] flex flex-col">
              <div className="p-6 pt-20 pb-4">
                 <h2 className="text-3xl font-heading font-bold mb-2">Settings</h2>
                 <p className="text-white/50 text-sm">Configure your safety preferences</p>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-20 space-y-8">
                 
                 {/* Profile Section */}
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase text-white/40 tracking-widest ml-2">Profile</h3>
                    <div className="bg-white/5 rounded-2xl overflow-hidden">
                       <button onClick={() => setScreen('profile')} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><User className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Personal Information</span>
                                <span className="block text-xs text-white/50">Name, emergency contacts</span>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-white/30" />
                       </button>
                       <button onClick={() => setScreen('profile')} className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400"><Phone className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Guardian Contacts</span>
                                <span className="block text-xs text-white/50">{contacts.length} contacts configured</span>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-white/30" />
                       </button>
                    </div>
                 </div>

                 {/* Safety Features Section */}
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase text-white/40 tracking-widest ml-2">Safety Features</h3>
                    <div className="bg-white/5 rounded-2xl overflow-hidden">
                       <div className="w-full flex items-center justify-between p-4 border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400"><Mic className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Voice Activation</span>
                                <span className="block text-xs text-white/50">Say "Help Raksha" to trigger SOS</span>
                             </div>
                          </div>
                          <button 
                             onClick={() => setSettings(s => ({...s, voiceActivation: !s.voiceActivation}))}
                             className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.voiceActivation ? 'bg-[#4fb7b3]' : 'bg-white/20'}`}
                          >
                             <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.voiceActivation ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                       </div>
                       
                       <div className="w-full flex items-center justify-between p-4 border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><MapPin className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Location Tracking</span>
                                <span className="block text-xs text-white/50">Real-time GPS updates</span>
                             </div>
                          </div>
                          <button 
                             onClick={() => setSettings(s => ({...s, locationTracking: !s.locationTracking}))}
                             className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.locationTracking ? 'bg-[#4fb7b3]' : 'bg-white/20'}`}
                          >
                             <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.locationTracking ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                       </div>

                       <div className="w-full flex items-center justify-between p-4 border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-red-500/20 rounded-lg text-red-400"><Video className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Auto Record Evidence</span>
                                <span className="block text-xs text-white/50">Start recording on alert trigger</span>
                             </div>
                          </div>
                          <button 
                             onClick={() => setSettings(s => ({...s, autoRecord: !s.autoRecord}))}
                             className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.autoRecord ? 'bg-[#4fb7b3]' : 'bg-white/20'}`}
                          >
                             <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.autoRecord ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                       </div>
                       
                       {/* Thinking Mode Integration */}
                       <div className="w-full flex items-center justify-between p-4">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><BrainCircuit className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Smart Intelligence (Thinking Mode)</span>
                                <span className="block text-xs text-white/50">Use Gemini 3 Pro for deep reasoning</span>
                             </div>
                          </div>
                          <button 
                             onClick={() => setSettings(s => ({...s, thinkingMode: !s.thinkingMode}))}
                             className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.thinkingMode ? 'bg-purple-600' : 'bg-white/20'}`}
                          >
                             <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.thinkingMode ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                       </div>
                    </div>
                 </div>

                 {/* Notifications Section */}
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase text-white/40 tracking-widest ml-2">Notifications</h3>
                    <div className="bg-white/5 rounded-2xl overflow-hidden">
                       <div className="w-full flex items-center justify-between p-4 border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400"><Bell className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Push Notifications</span>
                                <span className="block text-xs text-white/50">Alerts and safety updates</span>
                             </div>
                          </div>
                          <button 
                             onClick={() => setSettings(s => ({...s, pushNotifications: !s.pushNotifications}))}
                             className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.pushNotifications ? 'bg-[#4fb7b3]' : 'bg-white/20'}`}
                          >
                             <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.pushNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                       </div>
                       <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-white/5 rounded-lg text-white/60"><Settings className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Notification Preferences</span>
                                <span className="block text-xs text-white/50">Customize alert types</span>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-white/30" />
                       </button>
                    </div>
                 </div>

                 {/* Privacy & Security */}
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase text-white/40 tracking-widest ml-2">Privacy & Security</h3>
                    <div className="bg-white/5 rounded-2xl overflow-hidden">
                       <div className="w-full flex items-center justify-between p-4 border-b border-white/5">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400"><ShieldCheck className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Data Encryption</span>
                                <span className="block text-xs text-white/50">End-to-end protection</span>
                             </div>
                          </div>
                          <span className="text-xs font-bold text-[#a8fbd3] uppercase px-2 py-1 bg-[#a8fbd3]/10 rounded">Active</span>
                       </div>
                       <button className="w-full flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-white/5 rounded-lg text-white/60"><Lock className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Permissions</span>
                                <span className="block text-xs text-white/50">Camera, microphone, location</span>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-white/30" />
                       </button>
                       <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-white/5 rounded-lg text-white/60"><FileText className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">Privacy Policy</span>
                                <span className="block text-xs text-white/50">How we protect your data</span>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-white/30" />
                       </button>
                    </div>
                 </div>

                 {/* About */}
                 <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase text-white/40 tracking-widest ml-2">About</h3>
                    <div className="bg-white/5 rounded-2xl overflow-hidden">
                       <div className="w-full flex items-center justify-between p-4">
                          <div className="flex items-center gap-3">
                             <div className="p-2 bg-white/5 rounded-lg text-white/60"><Info className="w-5 h-5" /></div>
                             <div className="text-left">
                                <span className="block font-bold text-sm">App Version</span>
                                <span className="block text-xs text-white/50">1.0.0 (Build 1)</span>
                             </div>
                          </div>
                          <span className="text-xs font-mono text-white/40">v1.0.0</span>
                       </div>
                    </div>
                 </div>

              </div>
           </div>
        )}

        {/* SOS ACTIVE SCREEN */}
        {screen === 'sos-active' && (
           <div className="h-full flex flex-col relative bg-black">
               {/* Background Camera Feed for Evidence */}
               <div className="absolute inset-0 z-0 opacity-40">
                    {cameraStream ? (
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                            <Video className="w-16 h-16 text-white/20 animate-pulse" />
                        </div>
                    )}
               </div>
               
               {/* Red Overlay Pattern */}
               <div className="absolute inset-0 z-0 bg-gradient-to-b from-red-900/50 via-red-600/20 to-black/80 mix-blend-overlay animate-pulse"></div>
               <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>

               <div className="relative z-10 flex flex-col h-full p-6 pt-12">
                   
                   {/* Header */}
                   <div className="flex flex-col items-center mb-8">
                       <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center animate-ping mb-6 shadow-[0_0_40px_rgba(220,38,38,0.8)]">
                           <Siren className="w-10 h-10 text-white" />
                       </div>
                       <h1 className="text-4xl font-black text-white uppercase tracking-tighter text-center drop-shadow-2xl">SOS ACTIVE</h1>
                       <p className="text-red-200 font-mono text-xs uppercase tracking-widest mt-2 animate-pulse bg-red-900/50 px-3 py-1 rounded">Transmitting Live Data...</p>
                   </div>

                   {/* Status Cards */}
                   <div className="space-y-3 flex-1">
                       <div className="bg-black/80 backdrop-blur-xl border border-red-500/50 p-4 rounded-xl flex items-center justify-between shadow-lg">
                           <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-500/20 rounded-lg">
                                    <MapPin className="w-5 h-5 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-white">Live Location</h3>
                                    <p className="text-xs text-white/60">Sharing with Guardians</p>
                                </div>
                           </div>
                           <div className="flex items-center gap-2">
                               <span className="text-[10px] text-green-400 font-bold uppercase">Sent</span>
                               <CheckCircle className="w-4 h-4 text-green-400" />
                           </div>
                       </div>

                       <div className="bg-black/80 backdrop-blur-xl border border-red-500/50 p-4 rounded-xl flex items-center justify-between shadow-lg">
                           <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-500/20 rounded-lg">
                                    <Video className="w-5 h-5 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-white">Evidence Recording</h3>
                                    <p className="text-xs text-white/60">Auto-uploading to vault</p>
                                </div>
                           </div>
                           <div className="text-xs font-mono text-red-400 font-bold flex items-center gap-2">
                               <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                               REC {evidenceProgress}%
                           </div>
                       </div>

                        <div className="bg-black/80 backdrop-blur-xl border border-red-500/50 p-4 rounded-xl flex items-center justify-between shadow-lg">
                           <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-500/20 rounded-lg">
                                    <Mic className="w-5 h-5 text-red-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-white">Audio Stream</h3>
                                    <p className="text-xs text-white/60">Microphone active</p>
                                </div>
                           </div>
                           <div className="flex gap-0.5 items-end h-4">
                               <div className="w-1 bg-red-400 h-2 animate-pulse"></div>
                               <div className="w-1 bg-red-400 h-4 animate-pulse delay-75"></div>
                               <div className="w-1 bg-red-400 h-3 animate-pulse delay-150"></div>
                           </div>
                       </div>
                   </div>

                   {/* Actions */}
                   <div className="mt-auto space-y-4 pb-8">
                       <button 
                          onClick={toggleSiren}
                          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 border shadow-xl transition-all ${isSirenPlaying ? 'bg-white text-black border-white hover:bg-gray-200' : 'bg-red-600 text-white border-red-500 hover:bg-red-700'}`}
                       >
                           <Siren className="w-5 h-5" />
                           {isSirenPlaying ? 'SILENCE ALARM' : 'TRIGGER LOUD ALARM'}
                       </button>

                       <button 
                          onClick={handleIamSafe}
                          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2 border border-emerald-400/50"
                       >
                           <ShieldCheck className="w-5 h-5" />
                           I AM SAFE
                       </button>
                   </div>
               </div>
           </div>
        )}

        {/* MONITOR SCREEN */}
        {screen === 'monitor' && (
            <div className="h-full flex flex-col relative bg-black">
               {/* Camera Feed */}
               <div className="flex-1 relative overflow-hidden">
                  {cameraError ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50">
                          <EyeOff className="w-16 h-16 mb-4" />
                          <p>Camera Access Denied</p>
                      </div>
                  ) : (
                     <>
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline 
                          muted 
                          className="absolute inset-0 w-full h-full object-cover opacity-60" 
                        />
                        <canvas 
                          ref={monitorCanvasRef}
                          className="absolute inset-0 w-full h-full z-10"
                        />
                     </>
                  )}
                  
                  {/* Recording UI Overlay */}
                  {isRecordingEvidence && (
                      <div className="absolute inset-0 z-30 pointer-events-none">
                          <div className="absolute top-4 right-4 flex items-center gap-2">
                             <div className="w-4 h-4 rounded-full bg-red-600 animate-pulse shadow-[0_0_10px_red]"></div>
                             <span className="text-white font-bold tracking-widest text-sm drop-shadow-md">REC</span>
                          </div>
                          <div className="absolute inset-0 border-[6px] border-red-600/50 animate-pulse"></div>
                      </div>
                  )}

                  {/* HUD Overlay */}
                  <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-20">
                     <div className="flex justify-between items-start">
                        <div className="bg-black/60 backdrop-blur-md border border-[#a8fbd3]/30 px-4 py-2 rounded-lg">
                           <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                              <span className="text-[#a8fbd3] font-mono text-xs uppercase tracking-widest">Live Feed Analysis</span>
                           </div>
                        </div>
                        <button onClick={() => setScreen('home')} className="pointer-events-auto p-3 bg-black/40 backdrop-blur-md rounded-full text-white border border-white/10 hover:bg-white/10">
                           <X className="w-6 h-6" />
                        </button>
                     </div>

                     <AnimatePresence>
                        {monitorAnalysis && (
                           <motion.div 
                             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                             className="pointer-events-auto bg-black/80 backdrop-blur-xl border border-white/20 p-4 rounded-2xl mb-4 max-h-[40vh] overflow-y-auto"
                           >
                              <div className="flex justify-between items-start mb-2">
                                 <h3 className="text-[#a8fbd3] font-bold uppercase tracking-wider text-sm">Threat Assessment</h3>
                                 <button onClick={() => setMonitorAnalysis(null)} className="text-white/50 hover:text-white"><X className="w-4 h-4" /></button>
                              </div>
                              <div className="text-xs text-gray-200 whitespace-pre-wrap font-mono leading-relaxed">
                                 {monitorAnalysis}
                              </div>
                           </motion.div>
                        )}
                     </AnimatePresence>

                     <div className="flex justify-center pointer-events-auto pb-8">
                         <button 
                            onClick={handleMonitorAnalyze}
                            disabled={isAnalyzingThreat}
                            className="group relative flex items-center justify-center"
                         >
                            <div className={`absolute inset-0 bg-[#a8fbd3] blur-lg opacity-20 group-hover:opacity-40 transition-opacity rounded-full ${isAnalyzingThreat ? 'animate-pulse' : ''}`}></div>
                            <div className="relative bg-white text-black px-8 py-4 rounded-full font-bold text-lg flex items-center gap-2 hover:scale-105 transition-transform">
                               {isAnalyzingThreat ? <Loader2 className="animate-spin w-5 h-5" /> : <Scan className="w-5 h-5" />}
                               {isAnalyzingThreat ? 'ANALYZING...' : 'SCAN THREAT'}
                            </div>
                         </button>
                     </div>
                  </div>
               </div>
            </div>
        )}

        {/* CHAT SCREEN (Restored) */}
        {screen === 'chat' && (
           <AIChat 
             onBack={() => setScreen(previousScreen)} 
             userLocation={userLocation}
             initialQuery={chatInitialInput}
             onClearInitialQuery={() => setChatInitialInput('')}
           />
        )}

        {/* MAP SCREEN (Restored) */}
        {screen === 'map' && (
           <div className="h-full relative">
              <div id="leaflet-map" className="w-full h-full z-0 bg-[#1a1a1a]" />
              
              {/* Back Button */}
              <button onClick={() => setScreen('home')} className="absolute top-4 left-4 z-10 p-3 bg-black/60 backdrop-blur-md rounded-full text-white border border-white/10 hover:bg-black/80 transition-all">
                 <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Map Controls (Right Side) */}
              <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                 {/* Locate Me Button */}
                 <button onClick={handleLocateMe} className="p-3 bg-black/60 backdrop-blur-md rounded-full text-white border border-white/10 hover:bg-[#4fb7b3] hover:text-black transition-all">
                    <Crosshair className="w-6 h-6" />
                 </button>
                 
                 {/* Layers Button */}
                 <button onClick={() => setShowLayers(!showLayers)} className={`p-3 backdrop-blur-md rounded-full border border-white/10 transition-all ${showLayers ? 'bg-[#4fb7b3] text-black' : 'bg-black/60 text-white hover:bg-black/80'}`}>
                    <Layers className="w-6 h-6" />
                 </button>
              </div>

              {/* Layer Selection Menu */}
              <AnimatePresence>
                 {showLayers && (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      className="absolute top-20 right-16 z-20 bg-black/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex flex-col gap-1 w-40 shadow-2xl"
                    >
                       <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest px-2 py-1">Map Style</h3>
                       {[
                         { id: 'googleStreet', name: 'Google Street' },
                         { id: 'googleSat', name: 'Google Satellite' },
                         { id: 'googleHybrid', name: 'Google Hybrid' },
                         { id: 'googleTerrain', name: 'Google Terrain' },
                         { id: 'dark', name: 'Dark Mode' }
                       ].map(l => (
                          <button 
                             key={l.id} 
                             onClick={() => { setActiveLayer(l.id as MapLayer); setShowLayers(false); }}
                             className={`text-left px-3 py-2 rounded-lg text-xs font-bold transition-all ${activeLayer === l.id ? 'bg-[#4fb7b3] text-black' : 'text-white hover:bg-white/10'}`}
                          >
                             {l.name}
                          </button>
                       ))}
                    </motion.div>
                 )}
              </AnimatePresence>
              
              {selectedPlace && (
                 <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-md p-4 rounded-2xl border border-white/20 z-20">
                     <div className="flex justify-between items-start">
                        <div>
                           <h3 className="text-white font-bold text-lg">{selectedPlace.name}</h3>
                           <p className="text-white/60 text-sm">{selectedPlace.address}</p>
                           <p className="text-[#a8fbd3] text-xs font-mono mt-1">{selectedPlace.distance} • {selectedPlace.rating} ★</p>
                        </div>
                        <button onClick={() => setSelectedPlace(null)} className="p-1"><X className="w-5 h-5 text-white/50" /></button>
                     </div>
                 </div>
              )}
           </div>
        )}

        {/* DISCOVER / VAULT SCREEN (Restored) */}
        {screen === 'discover' && (
           <div className="h-full flex flex-col bg-black/90 text-white relative">
              <div className="p-4 pt-16 pb-4 bg-gradient-to-b from-black to-transparent">
                 <button onClick={() => setScreen('home')} className="absolute top-4 left-4 z-10 p-2 bg-white/10 rounded-full"><ChevronLeft /></button>
                 <h2 className="text-3xl font-heading font-bold mb-4">{discoverTab === 'intel' ? 'Safety Intel' : 'Safety Vault'}</h2>
                 
                 <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
                    <button 
                       onClick={() => setDiscoverTab('intel')}
                       className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${discoverTab === 'intel' ? 'bg-[#4fb7b3] text-black' : 'text-white/50 hover:text-white'}`}
                    >
                       Live News
                    </button>
                    <button 
                       onClick={() => setDiscoverTab('vault')}
                       className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${discoverTab === 'vault' ? 'bg-[#4fb7b3] text-black' : 'text-white/50 hover:text-white'}`}
                    >
                       Tutorials
                    </button>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 pb-20">
                 {discoverTab === 'intel' ? (
                    <div className="space-y-4">
                       <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                          <button onClick={() => setNewsRegion('India')} className={`px-4 py-1.5 rounded-full text-xs border ${newsRegion === 'India' ? 'bg-white text-black border-white' : 'border-white/20 text-white/60'}`}>India</button>
                          <button onClick={() => setNewsRegion('Global')} className={`px-4 py-1.5 rounded-full text-xs border ${newsRegion === 'Global' ? 'bg-white text-black border-white' : 'border-white/20 text-white/60'}`}>Global</button>
                       </div>
                       
                       {isLoadingNews ? (
                          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-[#4fb7b3]" /></div>
                       ) : (
                          newsFeed.map(item => (
                             <div key={item.id} onClick={() => handleNewsClick(item)} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:bg-white/10 transition-colors cursor-pointer">
                                <div className="h-32 w-full overflow-hidden relative">
                                   <img src={item.imageUrl} className="w-full h-full object-cover" alt={item.title} />
                                   <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] font-bold uppercase">{item.category}</div>
                                </div>
                                <div className="p-4">
                                   <h3 className="font-bold text-sm mb-1 leading-snug">{item.title}</h3>
                                   <p className="text-xs text-white/50 mb-2 line-clamp-2">{item.summary}</p>
                                   <div className="flex justify-between items-center text-[10px] text-white/30">
                                      <span>{item.source}</span>
                                      <span>{item.timeAgo}</span>
                                   </div>
                                </div>
                             </div>
                          ))
                       )}
                    </div>
                 ) : (
                    <div className="space-y-4">
                       {TUTORIALS.map(tutorial => (
                          <div key={tutorial.id} onClick={() => setActiveTutorial(tutorial)} className="flex gap-4 bg-white/5 border border-white/10 p-3 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                             <div className="w-24 h-24 rounded-lg bg-black overflow-hidden relative flex-shrink-0">
                                <img src={tutorial.thumbnail} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" alt={tutorial.title} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                   <PlayCircle className="w-8 h-8 text-white opacity-80" />
                                </div>
                             </div>
                             <div className="flex-1 flex flex-col justify-center">
                                <div className="flex justify-between items-start">
                                   <span className="text-[10px] text-[#4fb7b3] uppercase font-bold tracking-wider mb-1">{tutorial.category}</span>
                                   <span className="text-[10px] text-white/40">{tutorial.duration}</span>
                                </div>
                                <h3 className="font-bold text-sm mb-1">{tutorial.title}</h3>
                                <p className="text-xs text-white/50 line-clamp-1">{tutorial.steps[0]}</p>
                             </div>
                          </div>
                       ))}
                    </div>
                 )}
              </div>
           </div>
        )}

        {/* PROFILE SCREEN (Restored) */}
        {screen === 'profile' && (
           <div className="h-full flex flex-col bg-black/90">
               <div className="p-6 pt-16 text-center border-b border-white/10 bg-gradient-to-b from-[#4fb7b3]/10 to-transparent">
                  <button onClick={() => setScreen('home')} className="absolute top-4 left-4 z-10 p-2 bg-white/10 rounded-full"><ChevronLeft /></button>
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-[#4fb7b3] mb-4 shadow-[0_0_20px_rgba(79,183,179,0.3)]">
                     <img src={userProfile.photoUrl} className="w-full h-full object-cover" alt="Profile" />
                  </div>
                  <h2 className="text-2xl font-bold">{userProfile.name}</h2>
                  <p className="text-white/50 text-sm">{userProfile.phone}</p>
               </div>
               
               <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div>
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-bold uppercase text-white/60 tracking-widest">Emergency Contacts</h3>
                        <button onClick={() => setIsAddingContact(true)} className="p-2 bg-white/10 rounded-full hover:bg-white/20"><Plus className="w-4 h-4" /></button>
                     </div>
                     
                     <div className="space-y-3">
                        {contacts.map(contact => (
                           <div key={contact.id} className="flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-xl">
                              <div className="flex items-center gap-4">
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${contact.type === 'Authority' ? 'bg-blue-500/20 text-blue-400' : 'bg-pink-500/20 text-pink-400'}`}>
                                    {contact.name[0]}
                                 </div>
                                 <div>
                                    <h4 className="font-bold">{contact.name}</h4>
                                    <p className="text-xs text-white/50">{contact.type} • {contact.number}</p>
                                 </div>
                              </div>
                              <button className="p-2 text-white/30 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Add Contact Form (Conditional) */}
                  {isAddingContact && (
                     <div className="bg-white/5 border border-white/10 p-4 rounded-xl animate-in fade-in slide-in-from-top-4">
                        <h4 className="font-bold text-sm mb-3">Add New Contact</h4>
                        <div className="space-y-2 mb-4">
                           <input 
                              placeholder="Name" 
                              className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
                              value={newContact.name}
                              onChange={e => setNewContact({...newContact, name: e.target.value})}
                           />
                           <input 
                              placeholder="Phone Number" 
                              className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm"
                              value={newContact.number}
                              onChange={e => setNewContact({...newContact, number: e.target.value})}
                           />
                           <select 
                              className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white/70"
                              value={newContact.type}
                              onChange={e => setNewContact({...newContact, type: e.target.value})}
                           >
                              <option>Family</option>
                              <option>Friend</option>
                              <option>Other</option>
                           </select>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => setIsAddingContact(false)} className="flex-1 py-2 rounded bg-white/10 text-xs font-bold">CANCEL</button>
                           <button 
                              onClick={() => {
                                 if(newContact.name && newContact.number) {
                                    setContacts([...contacts, { ...newContact, id: Date.now().toString() }]);
                                    setNewContact({ name: '', number: '', type: 'Family' });
                                    setIsAddingContact(false);
                                 }
                              }} 
                              className="flex-1 py-2 rounded bg-[#4fb7b3] text-black text-xs font-bold"
                           >
                              SAVE
                           </button>
                        </div>
                     </div>
                  )}

                  <button onClick={() => setScreen('splash')} className="w-full py-4 bg-red-500/10 text-red-400 border border-red-500/30 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-500/20">
                     <LogOut className="w-4 h-4" /> LOGOUT
                  </button>
               </div>
           </div>
        )}

        {/* Video Player Overlay */}
        <AnimatePresence>
          {activeTutorial && (
            <VideoPlayerOverlay 
              tutorial={activeTutorial} 
              onClose={() => setActiveTutorial(null)}
              onSmartAnalyze={handleTutorialSmartAnalysis}
            />
          )}
        </AnimatePresence>

      </div>
    </>
  );
};

export default App;