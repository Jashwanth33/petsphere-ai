import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { AuthContext } from '../../App';
import api from '../services/api';

export default function CommunityScreen() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');

  useEffect(() => {
    api.get('/community/posts').then(r => { setPosts(r.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handlePost = async () => {
    if (!newPost.trim()) return;
    try {
      await api.post('/community/posts', { content: newPost, mediaType: 'none' });
      setNewPost('');
      const { data } = await api.get('/community/posts');
      setPosts(data || []);
    } catch {}
  };

  const handleLike = async (postId) => {
    try {
      await api.post(`/community/posts/${postId}/like`);
      setPosts(posts.map(p => p.id === postId ? { ...p, likes_count: p.isLiked ? p.likes_count - 1 : p.likes_count + 1, isLiked: !p.isLiked } : p));
    } catch {}
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Community</Text>
      {user && (
        <View style={styles.postForm}>
          <TextInput style={styles.postInput} value={newPost} onChangeText={setNewPost} placeholder="Share something about your pet..." multiline />
          <TouchableOpacity style={styles.postBtn} onPress={handlePost}><Text style={styles.postBtnText}>Post</Text></TouchableOpacity>
        </View>
      )}
      {loading ? <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 20 }} /> : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{item.first_name?.[0]}</Text></View>
                <View>
                  <Text style={styles.postAuthor}>{item.first_name} {item.last_name}</Text>
                  <Text style={styles.postTime}>{new Date(item.created_at).toLocaleString()}</Text>
                </View>
              </View>
              <Text style={styles.postContent}>{item.content}</Text>
              <View style={styles.postActions}>
                <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.actionBtn}>
                  <Text style={[styles.actionText, item.isLiked && { color: '#EF4444' }]}>♥ {item.likes_count}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                  <Text style={styles.actionText}>💬 {item.comments_count}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No posts yet</Text>}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  title: { fontSize: 24, fontWeight: '800', padding: 16, paddingBottom: 8 },
  postForm: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12, padding: 12, marginBottom: 8 },
  postInput: { fontSize: 15, minHeight: 60, textAlignVertical: 'top' },
  postBtn: { alignSelf: 'flex-end', backgroundColor: '#4F46E5', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 50, marginTop: 8 },
  postBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  postCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  postHeader: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  avatar: { width: 36, height: 36, borderRadius: 50, backgroundColor: '#4F46E5', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  postAuthor: { fontWeight: '600', fontSize: 14 },
  postTime: { fontSize: 11, color: '#9CA3AF' },
  postContent: { fontSize: 15, lineHeight: 22, marginBottom: 12 },
  postActions: { flexDirection: 'row', gap: 20 },
  actionBtn: { paddingVertical: 4 },
  actionText: { fontSize: 14, color: '#6B7280' },
  empty: { textAlign: 'center', color: '#9CA3AF', marginTop: 40, fontSize: 15 },
});
