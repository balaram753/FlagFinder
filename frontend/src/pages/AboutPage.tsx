import { motion } from 'framer-motion';
import { Shield, Cpu, Code, User, Terminal, ArrowRight, Heart, Zap, Globe } from 'lucide-react';

const DEV_DATA = {
    name: 'Chillagundla Balaram',
    role: 'IoT Penetration Tester',
    github: 'https://github.com/balaram753',
    linkedin: 'https://linkedin.com/in/chbalaram',
    instagram: 'https://instagram.com/_.roc_ram._',
    bio: 'Passionate about securing the physical and digital world. Specializing in IoT Penetration Testing and Security.',
    interests: ['IoT Penetration Testing', 'IoT Security', 'Penetration Testing', 'Embedded Systems'],
    skills: [
        { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
        { name: 'C', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg' },
        { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' },
        { name: 'HTML5', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
        { name: 'CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' },
        { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' },
        { name: 'Linux', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg' },
        { name: 'Arduino', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/arduino/arduino-original.svg' }
    ],
};

export function AboutPage() {
  return (
    <div style={{ height: '100vh', overflowY: 'auto', background: 'var(--bg-900)', padding: '60px 24px' }} className="hex-bg">
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        
        {/* Hero Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 40, alignItems: 'center', marginBottom: 60 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass glow-accent"
            style={{ 
              aspectRatio: '1/1', 
              borderRadius: 24, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ zIndex: 1, textAlign: 'center', width: '100%', height: '100%' }}>
              <img 
                src="/dev.png" 
                alt={DEV_DATA.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
            <div className="scanlines" style={{ position: 'absolute', inset: 0 }} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="badge" style={{ background: 'var(--accent-glow)', color: 'var(--accent)', marginBottom: 16 }}>
              About the Developer
            </div>
            <h1 style={{ fontSize: 48, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 12 }}>
              {DEV_DATA.name}
            </h1>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 20 }}>
              {DEV_DATA.role}
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32 }}>
              {DEV_DATA.bio}
            </p>
            
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a href={DEV_DATA.github} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '10px 18px' }}>
                <Terminal size={16} /> GitHub
              </a>
              <a href={DEV_DATA.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ padding: '10px 18px' }}>
                <Globe size={16} /> LinkedIn
              </a>
              <a href={DEV_DATA.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ padding: '10px 18px' }}>
                <Zap size={16} /> Instagram
              </a>
            </div>
          </motion.div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 32 }}>
          
          {/* Skills Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass"
            style={{ padding: 32 }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Code size={20} color="var(--purple)" /> Technical Arsenal
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 16 }}>
              {DEV_DATA.skills.map((skill) => (
                <div 
                  key={skill.name} 
                  className="glass"
                  style={{ 
                    padding: '16px 8px', 
                    textAlign: 'center', 
                    background: 'rgba(255,255,255,0.02)',
                    transition: 'transform 0.2s',
                  }}
                >
                  <img src={skill.icon} alt={skill.name} style={{ width: 32, height: 32, marginBottom: 8 }} />
                  <div style={{ fontSize: 11, fontWeight: 600 }}>{skill.name}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Interests & Contact */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass"
              style={{ padding: 32 }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Cpu size={20} color="var(--green)" /> Interests
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {DEV_DATA.interests.map((interest) => (
                  <div key={interest} className="badge" style={{ background: 'var(--bg-600)', border: '1px solid var(--border)', padding: '6px 12px' }}>
                    {interest}
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass glow-accent"
              style={{ padding: 32, textAlign: 'center' }}
            >
              <Terminal size={32} color="var(--accent)" style={{ marginBottom: 16 }} />
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Get in Touch</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
                Interested in IoT security or collaborations? Let's talk.
              </p>
              <a href="mailto:hello@balaram.dev" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Send Transmission <ArrowRight size={14} />
              </a>
            </motion.div>
          </div>

        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ textAlign: 'center', marginTop: 80, paddingBottom: 40, borderTop: '1px solid var(--bg-700)', paddingTop: 40 }}
        >
          <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            Built with <Heart size={10} color="var(--red)" /> for the Infosec Community ✦ 2026
          </div>
        </motion.div>

      </div>
    </div>
  );
}
