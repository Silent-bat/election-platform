'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { 
  ArrowRight, CheckCircle, ShieldCheck, Eye, Clock, Check, Shield, 
  Lock, Vote, User, ChevronRight, MousePointer, Phone, MapPin, Mail 
} from 'lucide-react';
import AuthDialog from '@/components/auth/AuthDialog';
import { motion, useAnimation, useScroll, useInView, useSpring, AnimatePresence } from 'framer-motion';

// Variants for animations
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const popIn = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1, 
    transition: { 
      type: "spring", 
      stiffness: 260, 
      damping: 20 
    } 
  }
};

const slideIn = {
  hidden: { x: -60, opacity: 0 },
  visible: { 
    x: 0, 
    opacity: 1, 
    transition: { 
      type: "spring", 
      stiffness: 100,
      damping: 20
    } 
  }
};

// Modern gradients for backgrounds
const modernGradient = "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600";
const lightGradient = "bg-gradient-to-r from-blue-50 via-indigo-50 to-gray-50";
const glassmorphism = "backdrop-blur-md bg-white/70 border border-white/20 shadow-lg";

export default function HomePage() {
  const { data: session } = useSession();
  
  // Dialog control state
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [activeAuthTab, setActiveAuthTab] = useState<'login' | 'register'>('register');
  
  // Refs for detecting when elements are in view
  const featuresRef = useRef(null);
  const stepsRef = useRef(null);
  const testimonialsRef = useRef(null);
  
  // Animation controls
  const featuresControls = useAnimation();
  const stepsControls = useAnimation();
  const testimonialsControls = useAnimation();
  
  // Animation states
  const featuresInView = useInView(featuresRef, { once: false, amount: 0.3 });
  const stepsInView = useInView(stepsRef, { once: false, amount: 0.3 });
  const testimonialsInView = useInView(testimonialsRef, { once: false, amount: 0.3 });
  
  // Effect to trigger animations when elements are visible
  useEffect(() => {
    if (featuresInView) featuresControls.start('visible');
    if (stepsInView) stepsControls.start('visible');
    if (testimonialsInView) testimonialsControls.start('visible');
  }, [featuresInView, stepsInView, testimonialsInView, featuresControls, stepsControls, testimonialsControls]);

  // Login dialog function
  const openLoginDialog = () => {
    setActiveAuthTab('login');
    setIsAuthDialogOpen(true);
  };

  // Register dialog function
  const openRegisterDialog = () => {
    setActiveAuthTab('register');
    setIsAuthDialogOpen(true);
  };
  
  // Scroll animation
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="flex flex-col min-h-screen relative">
      {/* Scroll progress indicator */}
      <motion.div 
        className={`fixed top-0 left-0 right-0 h-1 z-[100] origin-left ${modernGradient}`}
        style={{ scaleX }}
      />
      
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-lg">
        <div className="container flex h-16 items-center justify-between">
          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className={`w-10 h-10 rounded-xl ${modernGradient} flex items-center justify-center text-white font-bold`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              E
            </motion.div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Election</span>
          </motion.div>
          
          <motion.nav 
            className="hidden md:flex items-center gap-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Link href="/" className="text-sm font-medium text-blue-900 hover:text-blue-700 relative group">
              Home
              <motion.span 
                className={`absolute -bottom-1 left-0 w-0 h-0.5 ${modernGradient} group-hover:w-full`}
                transition={{ duration: 0.3 }}
                whileHover={{ width: '100%' }}
              />
            </Link>
            <Link href="/about" className="text-sm font-medium text-gray-500 hover:text-blue-700 relative group">
              About
              <motion.span 
                className={`absolute -bottom-1 left-0 w-0 h-0.5 ${modernGradient} group-hover:w-full`}
                transition={{ duration: 0.3 }}
              />
            </Link>
            <Link href="/service" className="text-sm font-medium text-gray-500 hover:text-blue-700 relative group">
              Services
              <motion.span 
                className={`absolute -bottom-1 left-0 w-0 h-0.5 ${modernGradient} group-hover:w-full`}
                transition={{ duration: 0.3 }}
              />
            </Link>
            <Link href="/contact" className="text-sm font-medium text-gray-500 hover:text-blue-700 relative group">
              Contact
              <motion.span 
                className={`absolute -bottom-1 left-0 w-0 h-0.5 ${modernGradient} group-hover:w-full`}
                transition={{ duration: 0.3 }}
              />
            </Link>
            <Link href="/faq" className="text-sm font-medium text-gray-500 hover:text-blue-700 relative group">
              FAQ
              <motion.span 
                className={`absolute -bottom-1 left-0 w-0 h-0.5 ${modernGradient} group-hover:w-full`}
                transition={{ duration: 0.3 }}
              />
            </Link>
          </motion.nav>
          
          <motion.div 
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {session ? (
              <Link href="/dashboard">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button className={`${modernGradient} hover:opacity-90 rounded-lg font-medium`}>
                    Dashboard
                  </Button>
                </motion.div>
              </Link>
            ) : (
              <>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    variant="outline" 
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                    onClick={openLoginDialog}
                  >
                    Sign In
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    className={`${modernGradient} hover:opacity-90 rounded-lg font-medium`}
                    onClick={openRegisterDialog}
                  >
                    Register Now
                  </Button>
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-50 text-blue-600 mb-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <span className="w-2 h-2 rounded-full bg-blue-600 mr-2"></span>
                Secure Online Voting Platform
              </motion.div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                <span className="block">Cast your vote</span>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">securely online</span>
              </h1>
              
              <p className="text-lg text-gray-600 mb-8">
                Our platform provides a seamless, secure, and transparent way to participate in elections. Vote from anywhere, anytime with complete confidence.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="lg" 
                    className={`${modernGradient} hover:opacity-90 rounded-lg px-6 py-6 font-medium text-base`}
                    onClick={openRegisterDialog}
                  >
                    Get Started <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="rounded-lg px-6 py-6 font-medium text-base border-gray-300"
                  >
                    Learn More
                  </Button>
                </motion.div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 bg-white p-4 rounded-2xl shadow-xl overflow-hidden">
                <Image
                  src="/images/voting-app.png"
                  alt="Online Voting Platform"
                  width={600}
                  height={400}
                  className="rounded-xl"
                  priority
                />
              </div>
              
              {/* Decorative elements */}
              <motion.div 
                className="absolute -bottom-6 -right-6 w-64 h-64 rounded-full bg-blue-200 mix-blend-multiply filter blur-xl opacity-70 z-0"
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 10, 0]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div 
                className="absolute -top-6 -left-6 w-48 h-48 rounded-full bg-purple-200 mix-blend-multiply filter blur-xl opacity-70 z-0"
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, -10, 0]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section className="py-20 bg-gray-50" ref={featuresRef}>
        <div className="container">
          <motion.div 
            className="max-w-3xl mx-auto text-center mb-16"
            variants={fadeIn}
            initial="hidden"
            animate={featuresControls}
          >
            <motion.div 
              className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white shadow-sm border border-gray-200 mb-6"
              initial={{ opacity: 0, y: -20 }}
              animate={featuresControls}
              variants={{
                hidden: { opacity: 0, y: -20 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.2 } }
              }}
            >
              <span className={`w-2 h-2 rounded-full mr-2 ${modernGradient}`}></span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Key Features</span>
            </motion.div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              A secure and transparent voting experience
            </h2>
            <p className="text-gray-600 text-lg">
              Our platform combines cutting-edge security with ease of use to provide the most reliable online voting solution.
            </p>
          </motion.div>
          
          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="hidden"
            animate={featuresControls}
          >
            {[
              {
                icon: <ShieldCheck className="h-8 w-8 text-blue-600" />,
                title: "Military-grade Security",
                description: "End-to-end encryption and advanced security protocols protect every vote cast on our platform."
              },
              {
                icon: <Eye className="h-8 w-8 text-blue-600" />,
                title: "Complete Transparency",
                description: "Audit trails and verification systems ensure full transparency while maintaining voter privacy."
              },
              {
                icon: <Clock className="h-8 w-8 text-blue-600" />,
                title: "Efficient & Fast",
                description: "Rapid vote counting and result tabulation with real-time statistics and analysis."
              },
              {
                icon: <Check className="h-8 w-8 text-blue-600" />,
                title: "Easy to Use",
                description: "Intuitive interface designed for voters of all ages and technical abilities."
              },
              {
                icon: <Shield className="h-8 w-8 text-blue-600" />,
                title: "Fraud Prevention",
                description: "Advanced identity verification prevents duplicate voting and ensures election integrity."
              },
              {
                icon: <Lock className="h-8 w-8 text-blue-600" />,
                title: "Voter Privacy",
                description: "Anonymous voting records maintain the secrecy of each ballot while ensuring authenticity."
              }
            ].map((feature, index) => (
              <motion.div 
                key={index}
                className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden hover:shadow-md transition-shadow"
                variants={popIn}
              >
                <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-lg bg-blue-50 text-blue-600">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
                
                {/* Decorative circle */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full border border-blue-100 opacity-30"></div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials section */}
      <section className="py-24 relative overflow-hidden bg-gray-50" ref={testimonialsRef}>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-pattern opacity-10"></div>
        </div>
        
        <div className="container relative z-10">
          <motion.div 
            className="max-w-3xl mx-auto text-center mb-16"
            variants={fadeIn}
            initial="hidden"
            animate={testimonialsControls}
          >
            <motion.div 
              className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white shadow-sm border border-gray-200 mb-6"
              initial={{ opacity: 0, y: -20 }}
              animate={testimonialsControls}
              variants={{
                hidden: { opacity: 0, y: -20 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.2 } }
              }}
            >
              <span className={`w-2 h-2 rounded-full mr-2 ${modernGradient}`}></span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">Testimonials</span>
            </motion.div>
            
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-800 to-gray-600">
              Discover the experience of our users
            </h2>
            <p className="text-gray-600 text-lg">
              See how our platform is helping organizations run secure and efficient elections
            </p>
          </motion.div>
          
          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="hidden"
            animate={testimonialsControls}
          >
            {[
              {
                content: "The Election platform has completely transformed how we organize votes within our association. Simple, secure and effective!",
                author: "Marie Dupont",
                role: "Association President"
              },
              {
                content: "As an election administrator, I appreciate the detailed analytics and the ease of setting up complex voting structures.",
                author: "John Smith",
                role: "Electoral Commission"
              },
              {
                content: "The security features gave our members confidence in the voting process. The results were available instantly after closing.",
                author: "Sarah Johnson",
                role: "Community Leader"
              }
            ].map((testimonial, index) => (
              <motion.div 
                key={index}
                className="bg-white p-8 rounded-xl shadow-md relative overflow-hidden"
                variants={popIn}
              >
                <div className="text-5xl text-blue-100 absolute top-4 left-4">"</div>
                <div className="relative z-10">
                  <p className="text-gray-700 mb-6 relative z-10">"{testimonial.content}"</p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg mr-4">
                      {testimonial.author.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold">{testimonial.author}</h4>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-20 ${modernGradient} text-white`}>
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to transform your voting experience?</h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of organizations already using our platform for secure and transparent elections.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  className="bg-white text-blue-600 hover:bg-blue-50 rounded-lg px-8 py-6 font-medium"
                  onClick={openRegisterDialog}
                >
                  Create Account
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-white border-white hover:bg-blue-700 rounded-lg px-8 py-6 font-medium"
                >
                  Contact Us
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className={`w-10 h-10 rounded-xl ${modernGradient} flex items-center justify-center text-white font-bold`}>
                  E
                </div>
                <span className="text-xl font-bold">Election</span>
              </div>
              <p className="text-gray-400 mb-6">
                A secure platform to organize and participate in online elections.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/" className="text-gray-400 hover:text-white transition-colors">Home</Link></li>
                <li><Link href="/about" className="text-gray-400 hover:text-white transition-colors">About</Link></li>
                <li><Link href="/service" className="text-gray-400 hover:text-white transition-colors">Services</Link></li>
                <li><Link href="/faq" className="text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
                <li><Link href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-400">123 Election Street, City</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-400">+1 234 567 890</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-400">info@election-platform.com</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Subscribe</h4>
              <p className="text-gray-400 mb-4">Subscribe to our newsletter to receive updates.</p>
              <div className="flex">
                <input type="email" placeholder="Your email" className="px-4 py-2 rounded-l-lg w-full" />
                <Button className={`${modernGradient} rounded-r-lg`}>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">© 2023 Election Platform. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Link href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Dialog */}
      <AuthDialog 
        isOpen={isAuthDialogOpen} 
        onClose={() => setIsAuthDialogOpen(false)} 
        defaultTab={activeAuthTab} 
      />
    </div>
  );
}
