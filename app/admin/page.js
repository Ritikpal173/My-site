'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Eye, Edit, Trash2, MessageSquare, Mail, TrendingUp, Users, FileText, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import Navigation from '@/components/navigation'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { supabase, getCurrentUser, isAdmin } from '@/lib/supabase'
import { toast } from 'sonner'

export default function AdminDashboard() {
  const [posts, setPosts] = useState([])
  const [comments, setComments] = useState([])
  const [contacts, setContacts] = useState([])
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalComments: 0,
    totalContacts: 0,
    totalViews: 0
  })
  const [loading, setLoading] = useState(true)
  const [userIsAdmin, setUserIsAdmin] = useState(false)

  useEffect(() => {
    checkAdminStatus()
  }, [])

  const checkAdminStatus = async () => {
    const adminStatus = await isAdmin()
    if (!adminStatus) {
      toast.error('Access denied. Admin privileges required.')
      window.location.href = '/'
      return
    }
    setUserIsAdmin(true)
    fetchDashboardData()
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch posts
      const { data: postsData } = await supabase
        .from('posts')
        .select(`
          *,
          users!posts_authorId_fkey (name, email)
        `)
        .order('createdAt', { ascending: false })
      
      // Fetch comments
      const { data: commentsData } = await supabase
        .from('comments')
        .select(`
          *,
          users!comments_userId_fkey (name, email),
          posts!comments_postId_fkey (title, slug)
        `)
        .order('createdAt', { ascending: false })
        .limit(20)
      
      // Fetch contacts
      const { data: contactsData } = await supabase
        .from('contacts')
        .select('*')
        .order('createdAt', { ascending: false })

      setPosts(postsData || [])
      setComments(commentsData || [])
      setContacts(contactsData || [])

      // Calculate stats
      const totalViews = (postsData || []).reduce((sum, post) => sum + (post.viewCount || 0), 0)
      setStats({
        totalPosts: (postsData || []).length,
        totalComments: (commentsData || []).length,
        totalContacts: (contactsData || []).length,
        totalViews
      })

      setLoading(false)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
      setLoading(false)
    }
  }

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)

      if (error) throw error

      toast.success('Post deleted successfully')
      fetchDashboardData()
    } catch (error) {
      console.error('Error deleting post:', error)
      toast.error('Failed to delete post')
    }
  }

  const handleTogglePostStatus = async (postId, currentStatus) => {
    try {
      const { error } = await supabase
        .from('posts')
        .update({ published: !currentStatus })
        .eq('id', postId)

      if (error) throw error

      toast.success(`Post ${!currentStatus ? 'published' : 'unpublished'} successfully`)
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating post status:', error)
      toast.error('Failed to update post status')
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

      if (error) throw error

      toast.success('Comment deleted successfully')
      fetchDashboardData()
    } catch (error) {
      console.error('Error deleting comment:', error)
      toast.error('Failed to delete comment')
    }
  }

  const handleUpdateContactStatus = async (contactId, newStatus) => {
    try {
      const { error } = await supabase
        .from('contacts')
        .update({ status: newStatus })
        .eq('id', contactId)

      if (error) throw error

      toast.success('Contact status updated')
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating contact status:', error)
      toast.error('Failed to update contact status')
    }
  }

  if (!userIsAdmin) {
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
      
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your blog content and monitor performance</p>
            </div>
            <Link href="/admin/new-post">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Post
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPosts}</div>
                <p className="text-xs text-muted-foreground">Published articles</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalViews}</div>
                <p className="text-xs text-muted-foreground">Across all posts</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Comments</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalComments}</div>
                <p className="text-xs text-muted-foreground">User interactions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Messages</CardTitle>
                <Mail className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalContacts}</div>
                <p className="text-xs text-muted-foreground">Contact submissions</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="posts" className="space-y-4">
            <TabsList>
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="comments">Comments</TabsTrigger>
              <TabsTrigger value="contacts">Messages</TabsTrigger>
            </TabsList>

            {/* Posts Tab */}
            <TabsContent value="posts">
              <Card>
                <CardHeader>
                  <CardTitle>Manage Posts</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Views</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {posts.map((post) => (
                          <TableRow key={post.id}>
                            <TableCell className="font-medium">
                              <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                                {post.title}
                              </Link>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{post.category}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={post.published ? "default" : "secondary"}>
                                {post.published ? 'Published' : 'Draft'}
                              </Badge>
                            </TableCell>
                            <TableCell>{post.viewCount || 0}</TableCell>
                            <TableCell>
                              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Link href={`/blog/${post.slug}`}>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Link href={`/admin/edit-post/${post.id}`}>
                                  <Button variant="ghost" size="sm">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleTogglePostStatus(post.id, post.published)}
                                >
                                  {post.published ? 'Unpublish' : 'Publish'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeletePost(post.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Comments Tab */}
            <TabsContent value="comments">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Comments</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {comments.map((comment) => (
                        <div key={comment.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium">{comment.users?.name || 'Anonymous'}</span>
                                <span className="text-sm text-muted-foreground">•</span>
                                <Link href={`/blog/${comment.posts?.slug}`} className="text-sm text-primary hover:underline">
                                  {comment.posts?.title}
                                </Link>
                                <span className="text-sm text-muted-foreground">•</span>
                                <span className="text-sm text-muted-foreground">
                                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="text-muted-foreground">{comment.comment}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Contacts Tab */}
            <TabsContent value="contacts">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Messages</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {contacts.map((contact) => (
                        <div key={contact.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{contact.name}</span>
                              <span className="text-sm text-muted-foreground">•</span>
                              <span className="text-sm text-muted-foreground">{contact.email}</span>
                              <Badge variant={contact.status === 'unread' ? 'default' : 'secondary'}>
                                {contact.status}
                              </Badge>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(contact.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                          {contact.subject && (
                            <p className="font-medium mb-2">{contact.subject}</p>
                          )}
                          <p className="text-muted-foreground mb-3">{contact.message}</p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateContactStatus(contact.id, 'read')}
                              disabled={contact.status === 'read'}
                            >
                              Mark as Read
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateContactStatus(contact.id, 'replied')}
                              disabled={contact.status === 'replied'}
                            >
                              Mark as Replied
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <a href={`mailto:${contact.email}?subject=Re: ${contact.subject || 'Your message'}`}>
                                Reply via Email
                              </a>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  )
}