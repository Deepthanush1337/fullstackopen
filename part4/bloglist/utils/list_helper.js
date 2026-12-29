const dummy = (blogs) => 1

const totalLikes = (blogs) => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((favorite, blog) => (blog.likes > favorite.likes ? blog : favorite))
}

const countByAuthor = (blogs) =>
  blogs.reduce((counts, blog) => {
    counts[blog.author] = (counts[blog.author] || 0) + 1
    return counts
  }, {})

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = countByAuthor(blogs)
  const [author, count] = Object.entries(counts).reduce((best, entry) =>
    entry[1] > best[1] ? entry : best
  )

  return { author, blogs: count }
}

const likesByAuthor = (blogs) =>
  blogs.reduce((likes, blog) => {
    likes[blog.author] = (likes[blog.author] || 0) + blog.likes
    return likes
  }, {})

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const likes = likesByAuthor(blogs)
  const [author, count] = Object.entries(likes).reduce((best, entry) =>
    entry[1] > best[1] ? entry : best
  )

  return { author, likes: count }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
