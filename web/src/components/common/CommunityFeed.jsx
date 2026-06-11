import React, { useState, useEffect, useRef } from 'react';
import { FaHeart, FaRegHeart, FaComment, FaShare, FaImage, FaVideo, FaPaw, FaTimes, FaTag } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './CommunityFeed.css';

export default function CommunityFeed({ userId = null }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [commentText, setCommentText] = useState({});
  const [expandedComments, setExpandedComments] = useState(null);
  const [showPetTagger, setShowPetTagger] = useState(false);
  const [myPets, setMyPets] = useState([]);
  const [taggedPets, setTaggedPets] = useState([]);
  const [showComments, setShowComments] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchPosts();
    if (user) {
      api.get('/pets', { params: { ownerId: user.id } })
        .then(r => setMyPets(r.data.pets || []))
        .catch(() => {});
    }
  }, [userId, user]);

  const fetchPosts = () => {
    setLoading(true);
    const params = userId ? { userId } : {};
    api.get('/community/posts', { params })
      .then(r => { setPosts(r.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const handleMediaSelect = (e) => {
    const files = Array.from(e.target.files);
    const previews = files.map(f => ({
      file: f,
      preview: URL.createObjectURL(f),
      type: f.type.startsWith('video') ? 'video' : 'image'
    }));
    setMediaFiles(prev => [...prev, ...previews].slice(0, 4));
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to post');
    if (!newPost.trim() && mediaFiles.length === 0) return;

    try {
      const mediaUrls = mediaFiles.map(m => m.preview);
      const mediaType = mediaFiles.length > 0 ? mediaFiles[0].type : 'none';

      await api.post('/community/posts', {
        content: newPost,
        mediaUrls,
        mediaType,
        taggedPets: taggedPets.map(p => p.id)
      });

      setNewPost('');
      setMediaFiles([]);
      setTaggedPets([]);
      fetchPosts();
      toast.success('Post created!');
    } catch (err) {
      toast.error('Failed to create post');
    }
  };

  const handleLike = async (postId) => {
    if (!user) return toast.error('Please login');
    try {
      await api.post(`/community/posts/${postId}/like`);
      setPosts(posts.map(p => p.id === postId ? {
        ...p,
        likes_count: p.isLiked ? p.likes_count - 1 : p.likes_count + 1,
        isLiked: !p.isLiked
      } : p));
    } catch {}
  };

  const toggleComments = async (postId) => {
    if (showComments[postId]) {
      setShowComments(prev => ({ ...prev, [postId]: false }));
      return;
    }
    try {
      const { data } = await api.get(`/community/posts/${postId}`);
      setPosts(posts.map(p => p.id === postId ? { ...p, comments: data.comments } : p));
      setShowComments(prev => ({ ...prev, [postId]: true }));
    } catch {}
  };

  const handleComment = async (postId) => {
    if (!user || !commentText[postId]?.trim()) return;
    try {
      await api.post(`/community/posts/${postId}/comments`, { content: commentText[postId] });
      setCommentText(prev => ({ ...prev, [postId]: '' }));
      const { data } = await api.get(`/community/posts/${postId}`);
      setPosts(posts.map(p => p.id === postId ? { ...p, comments: data.comments, comments_count: p.comments_count + 1 } : p));
    } catch {}
  };

  const tagPet = (pet) => {
    if (!taggedPets.find(p => p.id === pet.id)) {
      setTaggedPets(prev => [...prev, pet]);
    }
    setShowPetTagger(false);
  };

  const removeTag = (petId) => {
    setTaggedPets(prev => prev.filter(p => p.id !== petId));
  };

  const formatTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="community-feed">
      {/* Create Post */}
      {user && (
        <form className="create-post-card card" onSubmit={handlePost}>
          <div className="create-post-header">
            <div className="avatar">{user.firstName?.[0]}</div>
            <textarea
              className="post-textarea"
              value={newPost}
              onChange={e => setNewPost(e.target.value)}
              placeholder="Share something about your pet..."
              rows={3}
            />
          </div>

          {taggedPets.length > 0 && (
            <div className="tagged-pets">
              <FaTag />
              {taggedPets.map(pet => (
                <span key={pet.id} className="tagged-pet-chip">
                  <FaPaw /> {pet.name}
                  <button type="button" onClick={() => removeTag(pet.id)}><FaTimes /></button>
                </span>
              ))}
            </div>
          )}

          {mediaFiles.length > 0 && (
            <div className="media-preview-grid">
              {mediaFiles.map((m, i) => (
                <div key={i} className="media-preview-item">
                  {m.type === 'video' ? (
                    <video src={m.preview} />
                  ) : (
                    <img src={m.preview} alt="" />
                  )}
                  <button type="button" className="remove-media" onClick={() => removeMedia(i)}><FaTimes /></button>
                </div>
              ))}
            </div>
          )}

          <div className="create-post-actions">
            <div className="post-tools">
              <button type="button" className="tool-btn" onClick={() => fileInputRef.current?.click()}>
                <FaImage /> Photo
              </button>
              <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple onChange={handleMediaSelect} style={{ display: 'none' }} />
              <button type="button" className="tool-btn" onClick={() => setShowPetTagger(!showPetTagger)}>
                <FaPaw /> Tag Pet
              </button>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!newPost.trim() && mediaFiles.length === 0}>
              Post
            </button>
          </div>

          {showPetTagger && myPets.length > 0 && (
            <div className="pet-tagger-dropdown">
              <p className="text-xs text-secondary" style={{ marginBottom: 8 }}>Select a pet to tag:</p>
              {myPets.map(pet => (
                <button key={pet.id} type="button" className="pet-tagger-option" onClick={() => tagPet(pet)}>
                  <FaPaw /> {pet.name} <span className="text-xs text-secondary">({pet.breed})</span>
                </button>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Posts Feed */}
      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <FaPaw size={48} />
          <h3>No posts yet</h3>
          <p>Be the first to share something!</p>
        </div>
      ) : (
        <div className="posts-list">
          {posts.map(post => (
            <div key={post.id} className="post-card card">
              <div className="post-header">
                <Link to={`/users/${post.user_id}`} className="avatar">{post.avatar_url ? <img src={post.avatar_url} alt="" /> : post.first_name?.[0]}</Link>
                <div className="post-meta">
                  <Link to={`/users/${post.user_id}`} className="post-author">
                    {post.first_name} {post.last_name}
                  </Link>
                  <span className="badge badge-primary" style={{ marginLeft: 6, fontSize: 10 }}>{post.role}</span>
                  <span className="post-time">{formatTimeAgo(post.created_at)}</span>
                </div>
              </div>

              <div className="post-content">
                <p>{post.content}</p>

                {post.pet_name && (
                  <Link to={`/pets/${post.pet_id}`} className="pet-tag-display">
                    <FaPaw /> {post.pet_name} • {post.pet_breed}
                  </Link>
                )}
              </div>

              {post.media_urls?.length > 0 && (
                <div className={`post-media-grid grid-${Math.min(post.media_urls.length, 2)}`}>
                  {post.media_urls.map((url, i) => (
                    <div key={i} className="post-media">
                      {post.media_type === 'video' ? (
                        <video src={url} controls />
                      ) : (
                        <img src={url} alt="" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="post-stats">
                <span>{post.likes_count} likes</span>
                <span>{post.comments_count} comments</span>
              </div>

              <div className="post-actions-bar">
                <button className={`post-action-btn ${post.isLiked ? 'liked' : ''}`} onClick={() => handleLike(post.id)}>
                  {post.isLiked ? <FaHeart /> : <FaRegHeart />}
                  <span>Like</span>
                </button>
                <button className="post-action-btn" onClick={() => toggleComments(post.id)}>
                  <FaComment />
                  <span>Comment</span>
                </button>
                <button className="post-action-btn">
                  <FaShare />
                  <span>Share</span>
                </button>
              </div>

              {showComments[post.id] && (
                <div className="comments-section">
                  {post.comments?.map(comment => (
                    <div key={comment.id} className="comment-item">
                      <div className="avatar avatar-sm">{comment.first_name?.[0]}</div>
                      <div className="comment-bubble">
                        <strong>{comment.first_name} {comment.last_name}</strong>
                        <p>{comment.content}</p>
                      </div>
                    </div>
                  ))}
                  {user && (
                    <div className="comment-input-row">
                      <input
                        value={commentText[post.id] || ''}
                        onChange={e => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder="Write a comment..."
                        onKeyDown={e => e.key === 'Enter' && handleComment(post.id)}
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => handleComment(post.id)}>Send</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
