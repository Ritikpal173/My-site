'use client'

import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, BookOpen, Code, Shield, Brain, Award, Users, Coffee } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Navigation from '@/components/navigation'
import Link from 'next/link'

const skills = [
  { name: 'Python', level: 90, icon: '🐍' },
  { name: 'JavaScript', level: 85, icon: '🟨' },
  { name: 'React/Next.js', level: 80, icon: '⚛️' },
  { name: 'Ethical Hacking', level: 75, icon: '🔒' },
  { name: 'AI/ML', level: 70, icon: '🤖' },
  { name: 'Cybersecurity', level: 80, icon: '🛡️' }
]

const achievements = [
  {
    title: 'BSc Computer Science Student',
    description: 'Currently pursuing Bachelor of Science in Computer Science',
    icon: '🎓',
    year: '2024-Present'
  },
  {
    title: 'Tech Blog Platform',
    description: 'Built and launched this comprehensive blog platform',
    icon: '💻',
    year: '2025'
  },
  {
    title: 'Ethical Hacking Research',
    description: 'Conducted security research and vulnerability assessments',
    icon: '🔍',
    year: '2024'
  },
  {
    title: 'AI Projects',
    description: 'Developed multiple AI and machine learning projects',
    icon: '🤖',
    year: '2024'
  }
]

const interests = [
  { name: 'Ethical Hacking', icon: Shield, color: 'text-red-500' },
  { name: 'AI Research', icon: Brain, color: 'text-blue-500' },
  { name: 'Open Source', icon: Code, color: 'text-green-500' },
  { name: 'Learning', icon: BookOpen, color: 'text-purple-500' },
  { name: 'Community', icon: Users, color: 'text-orange-500' },
  { name: 'Coffee', icon: Coffee, color: 'text-amber-500' }
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="mb-8">
              <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-4xl font-bold text-white">
                RP
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Hi, I'm <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Ritik Pal</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              BSc Computer Science Student | Ethical Hacking Enthusiast | Tech Explorer
            </p>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Passionate about exploring the frontiers of technology, from ethical hacking and cybersecurity 
              to artificial intelligence and software development. I believe in learning by doing and sharing 
              knowledge with the community.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button asChild>
                <Link href="/contact">
                  <Mail className="h-4 w-4 mr-2" />
                  Get In Touch
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4 mr-2" />
                  GitHub
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                  <Linkedin className="h-4 w-4 mr-2" />
                  LinkedIn
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* About Me Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">About Me</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  I'm currently pursuing my Bachelor of Science in Computer Science, with a deep passion 
                  for ethical hacking and cybersecurity. My journey in technology began with curiosity 
                  about how systems work and how to make them more secure.
                </p>
                <p>
                  Through this blog, I share my learnings, discoveries, and insights in three main areas: 
                  coding and software development, ethical hacking and cybersecurity, and the fascinating 
                  world of artificial intelligence and machine learning.
                </p>
                <p>
                  I believe that knowledge grows when shared, and I'm committed to contributing to the 
                  tech community through educational content, open-source projects, and meaningful discussions.
                </p>
              </div>
            </div>
            
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <BookOpen className="h-5 w-5 mr-2 text-primary" />
                    Education
                  </h3>
                  <p className="text-muted-foreground">
                    Bachelor of Science in Computer Science<br />
                    <span className="text-sm">Current Student</span>
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Award className="h-5 w-5 mr-2 text-primary" />
                    Focus Areas
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Ethical Hacking</Badge>
                    <Badge variant="secondary">Cybersecurity</Badge>
                    <Badge variant="secondary">AI/ML</Badge>
                    <Badge variant="secondary">Web Development</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.section>

        {/* Skills Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">Skills & Technologies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((skill, index) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{skill.icon}</span>
                        <span className="font-semibold">{skill.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{skill.level}%</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <motion.div
                        className="bg-primary h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.level}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Achievements Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">Journey & Achievements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.title}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-2xl">
                        {achievement.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{achievement.title}</h3>
                          <Badge variant="outline">{achievement.year}</Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">{achievement.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Interests Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">What I'm Passionate About</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {interests.map((interest, index) => (
              <motion.div
                key={interest.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <interest.icon className={`h-8 w-8 mx-auto mb-3 ${interest.color}`} />
                  <p className="font-medium text-sm">{interest.name}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Call to Action */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="text-center"
        >
          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-12">
              <h2 className="text-3xl font-bold mb-4">Let's Connect!</h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                I'm always excited to discuss technology, share ideas, or collaborate on interesting projects. 
                Whether you have questions about ethical hacking, want to discuss AI, or just want to chat 
                about the latest in tech, feel free to reach out!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/contact">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Me a Message
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/categories">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Read My Articles
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </div>
  )
}