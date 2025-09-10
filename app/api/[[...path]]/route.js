import { NextResponse } from 'next/server'
import { supabase } from '../../../lib/supabase.js'

// GET /api/posts - Get all posts or single post
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const search = searchParams.get('search')
    const limit = searchParams.get('limit') || 10

    let query = supabase
      .from('posts')
      .select(`
        *,
        users!posts_authorId_fkey (
          name,
          email,
          avatarUrl
        )
      `)
      .eq('published', true)

    // Single post by slug
    if (slug) {
      const { data, error } = await query.eq('slug', slug).single()
      
      if (!error && data) {
        // Increment view count
        await supabase
          .from('posts')
          .update({ viewCount: (data.viewCount || 0) + 1 })
          .eq('id', data.id)
      }
      
      return NextResponse.json(data || {})
    }

    // Filter by category
    if (category) {
      query = query.eq('category', category)
    }

    // Filter by featured
    if (featured === 'true') {
      query = query.eq('featured', true)
    }

    // Search functionality
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
    }

    // Apply limit and ordering
    const { data, error } = await query
      .order('createdAt', { ascending: false })
      .limit(parseInt(limit))

    if (error) {
      console.error('Error fetching posts:', error)
      return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/posts - Create new post (admin only)
export async function POST(request) {
  try {
    const body = await request.json()
    const { path } = body

    // Handle different endpoints
    if (path === 'posts') {
      return await createPost(request, body)
    } else if (path === 'comments') {
      return await createComment(request, body)
    } else if (path === 'contacts') {
      return await createContact(request, body)
    } else if (path === 'auth/signup') {
      return await handleSignUp(request, body)
    } else if (path === 'posts/like') {
      return await likePost(request, body)
    }

    return NextResponse.json({ error: 'Invalid endpoint' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Create new post
async function createPost(request, body) {
  const { title, content, category, tags, coverImage, excerpt, featured } = body

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')

  // Get current user from auth header
  const authHeader = request.headers.get('authorization')
  if (!authHeader) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('posts')
    .insert([{
      title,
      slug,
      content,
      category,
      tags: tags || [],
      coverImage,
      excerpt,
      featured: featured || false,
      authorId: 'admin-id' // This should be dynamic based on authenticated user
    }])
    .select()
    .single()

  if (error) {
    console.error('Error creating post:', error)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }

  return NextResponse.json(data)
}

// Create comment
async function createComment(request, body) {
  const { postId, comment, parentId } = body

  const { data, error } = await supabase
    .from('comments')
    .insert([{
      postId,
      comment,
      parentId,
      userId: 'user-id' // This should be dynamic based on authenticated user
    }])
    .select(`
      *,
      users!comments_userId_fkey (
        name,
        avatarUrl
      )
    `)
    .single()

  if (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 })
  }

  return NextResponse.json(data)
}

// Create contact
async function createContact(request, body) {
  const { name, email, subject, message } = body

  const { data, error } = await supabase
    .from('contacts')
    .insert([{
      name,
      email,
      subject,
      message
    }])
    .select()
    .single()

  if (error) {
    console.error('Error creating contact:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data })
}

// Handle user signup
async function handleSignUp(request, body) {
  const { email, password, name } = body

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name }
    }
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ success: true, data })
}

// Like/unlike post
async function likePost(request, body) {
  const { postId, userId } = body

  // Check if user already liked this post
  const { data: existingLike } = await supabase
    .from('post_likes')
    .select('id')
    .eq('postId', postId)
    .eq('userId', userId)
    .single()

  if (existingLike) {
    // Unlike - remove the like
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('postId', postId)
      .eq('userId', userId)

    if (error) {
      return NextResponse.json({ error: 'Failed to unlike post' }, { status: 500 })
    }

    return NextResponse.json({ liked: false })
  } else {
    // Like - add the like
    const { error } = await supabase
      .from('post_likes')
      .insert([{ postId, userId }])

    if (error) {
      return NextResponse.json({ error: 'Failed to like post' }, { status: 500 })
    }

    return NextResponse.json({ liked: true })
  }
}

// GET comments for a post
export async function getComments(postId) {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      users!comments_userId_fkey (
        name,
        avatarUrl
      )
    `)
    .eq('postId', postId)
    .order('createdAt', { ascending: true })

  return { data: data || [], error }
}