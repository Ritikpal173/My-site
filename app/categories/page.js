'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, User, Eye, Heart, ArrowRight, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navigation from '@/components/navigation'
import { formatDistanceToNow } from 'date-fns'

const categories = [
  {
    name: 'Coding',
    description: 'Programming tutorials, best practices, and code examples',
    icon: '💻',
    color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
  },
  {
    name: 'Ethical Hacking',
    description: 'Cybersecurity insights, penetration testing, and security research',
    icon: '🔒',
    color: 'bg-red-500/10 text-red-700 dark:text-red-300'
  },
  {
    name: 'AI Technology',
    description: 'Artificial intelligence, machine learning, and emerging tech',
    icon: '🤖',
    color: 'bg-green-500/10 text-green-700 dark:text-green-300'
  }
]

export default function CategoriesPage() {
  const [posts, setPosts] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  useEffect(() => {
    if (activeCategory === 'All') {
      fetchPosts()
    } else {
      fetchPostsByCategory(activeCategory)
    }
  }, [activeCategory])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/posts?limit=20')
      const data = await response.json()
      setPosts(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setLoading(false)
    }
  }

  const fetchPostsByCategory = async (category) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/posts?category=${encodeURIComponent(category)}`)
      const data = await response.json()
      setPosts(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts by category:', error)
      setLoading(false)
    }
  }

  const getPostsByCategory = (categoryName) => {
    return posts.filter(post => post.category === categoryName)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Header */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Explore Categories
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Dive deep into coding, ethical hacking, and AI technology. 
              Choose your path and expand your knowledge.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Category Overview Cards */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold mb-8">Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full"
                      onClick={() => setActiveCategory(category.name)}>
                  <CardContent className="p-6">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${category.color}`}>
                      <span className="text-2xl">{category.icon}</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{category.name}</h3>
                    <p className="text-muted-foreground mb-4">{category.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">
                        {getPostsByCategory(category.name).length} articles
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveCategory(category.name)
                        }}
                      >
                        Explore
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Posts by Category */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Articles</h2>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm text-muted-foreground">
                {activeCategory === 'All' ? 'All Categories' : activeCategory}
              </span>
            </div>
          </div>

          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="All">All</TabsTrigger>
              <TabsTrigger value="Coding">Coding</TabsTrigger>
              <TabsTrigger value="Ethical Hacking">Ethical Hacking</TabsTrigger>
              <TabsTrigger value="AI Technology">AI Technology</TabsTrigger>
            </TabsList>

            <TabsContent value="All" className="mt-8">
              <PostGrid posts={posts} loading={loading} />
            </TabsContent>

            {categories.map((category) => (
              <TabsContent key={category.name} value={category.name} className="mt-8">
                <PostGrid 
                  posts={getPostsByCategory(category.name)} 
                  loading={loading} 
                  emptyMessage={`No articles found in ${category.name} category yet.`}
                />
              </TabsContent>
            ))}
          </Tabs>
        </motion.section>
      </div>
    </div>
  )
}

function PostGrid({ posts, loading, emptyMessage = "No articles found." }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📚</div>
        <h3 className="text-xl font-semibold mb-2">No Articles Yet</h3>
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {posts.map((post, index) => (
        <motion.div
          key={post.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <Card className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="md:flex">
              {post.coverImage && (
                <div className="md:w-1/4">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
              )}
              <CardContent className={`${post.coverImage ? 'md:w-3/4' : 'w-full'} p-6`}>
                <div className="flex items-center gap-4 mb-3">
                  <Badge variant="secondary">{post.category}</Badge>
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
                      <User className="h-4 w-4" />
                      {post.users?.name || 'Anonymous'}
                    </div>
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
  )
}