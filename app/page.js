'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, User, Eye, Heart, Search, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import Navigation from '@/components/navigation'
import { formatDistanceToNow } from 'date-fns'

export default function HomePage() {
  const [posts, setPosts] = useState([])
  const [featuredPosts, setFeaturedPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchPosts()
    fetchFeaturedPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts?limit=6')
      const data = await response.json()
      // Ensure data is an array, fallback to empty array if error
      setPosts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching posts:', error)
      setPosts([])
    }
  }

  const fetchFeaturedPosts = async () => {
    try {
      const response = await fetch('/api/posts?featured=true&limit=3')
      const data = await response.json()
      // Ensure data is an array, fallback to empty array if error
      setFeaturedPosts(Array.isArray(data) ? data : [])
      setLoading(false)
    } catch (error) {
      console.error('Error fetching featured posts:', error)
      setFeaturedPosts([])
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    
    try {
      const response = await fetch(`/api/posts?search=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      // Ensure data is an array, fallback to empty array if error
      setPosts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error searching posts:', error)
      setPosts([])
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    )
  }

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
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Tech Blog Platform
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              Exploring the frontiers of <span className="text-primary font-semibold">Coding</span>, 
              <span className="text-primary font-semibold"> Ethical Hacking</span>, and 
              <span className="text-primary font-semibold"> AI Technology</span>
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Join me on this journey through the ever-evolving world of technology
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-md mx-auto flex gap-2">
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12"
              />
              <Button type="submit" size="lg">
                <Search className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Featured Posts */}
            {featuredPosts.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mb-12"
              >
                <h2 className="text-3xl font-bold mb-6">Featured Articles</h2>
                <div className="grid gap-6">
                  {featuredPosts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="md:flex">
                          {post.coverImage && (
                            <div className="md:w-1/3">
                              <img
                                src={post.coverImage}
                                alt={post.title}
                                className="w-full h-48 md:h-full object-cover"
                              />
                            </div>
                          )}
                          <CardContent className="md:w-2/3 p-6">
                            <div className="flex items-center gap-4 mb-3">
                              <Badge variant="secondary">{post.category}</Badge>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                              </div>
                            </div>
                            <h3 className="text-2xl font-bold mb-3 hover:text-primary transition-colors">
                              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                            </h3>
                            <p className="text-muted-foreground mb-4 line-clamp-3">
                              {post.excerpt}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Eye className="h-4 w-4" />
                                  {post.viewCount || 0}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Heart className="h-4 w-4" />
                                  {post.likeCount || 0}
                                </div>
                              </div>
                              <Link href={`/blog/${post.slug}`}>
                                <Button variant="outline" size="sm">
                                  Read More
                                  <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Latest Posts */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <h2 className="text-3xl font-bold mb-6">Latest Articles</h2>
              <div className="grid gap-6">
                {posts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-3">
                          <Badge variant="outline">{post.category}</Badge>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <User className="h-4 w-4" />
                            {post.users?.name || 'Anonymous'}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold mb-3 hover:text-primary transition-colors">
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <p className="text-muted-foreground mb-4 line-clamp-2">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              {post.viewCount || 0}
                            </div>
                            <div className="flex items-center gap-1">
                              <Heart className="h-4 w-4" />
                              {post.likeCount || 0}
                            </div>
                          </div>
                          <Link href={`/blog/${post.slug}`}>
                            <Button variant="ghost" size="sm">
                              Read More
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          </div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="space-y-8"
          >
            {/* About */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">About</h3>
                <p className="text-muted-foreground mb-4">
                  Hi! I'm Ritik Pal, a BSc Computer Science student passionate about ethical hacking, 
                  coding, and AI technology. This blog is where I share my journey and insights.
                </p>
                <Link href="/about">
                  <Button variant="outline" size="sm">
                    Learn More
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">Categories</h3>
                <div className="space-y-3">
                  {['Coding', 'Ethical Hacking', 'AI Technology'].map((category) => (
                    <Link
                      key={category}
                      href={`/categories?category=${encodeURIComponent(category)}`}
                      className="block"
                    >
                      <Button variant="ghost" className="w-full justify-start">
                        {category}
                      </Button>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Newsletter */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">Stay Updated</h3>
                <p className="text-muted-foreground mb-4">
                  Get notified about new articles and updates.
                </p>
                <Link href="/contact">
                  <Button className="w-full">
                    Get In Touch
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.aside>
        </div>
      </div>
    </div>
  )
}