"use client";
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { formatChatTime } from '../../lib/utils';
import { supabase, config } from '../../lib/supabase';

function generateId() { return Math.random().toString(36).substr(2, 9); }

export default function Chat() {
  const state = useStore();
  const { chat = [], users, activeUser, updateState } = state;

  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const previewCount = files.length;

  const uploadChatImages = async (files) => {
    if (!files.length) return [];
    if (!supabase) {
      return Promise.all(Array.from(files).map((file) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      })));
    }
    const uploaded = [];
    for (const file of files) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${config.householdId}/${Date.now()}-${generateId()}.${ext}`;
      const { error } = await supabase.storage.from(config.storageBucket).upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from(config.storageBucket).getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }
    return uploaded;
  };

  const handleSend = async () => {
    if (!text.trim() && files.length === 0) return;
    setUploading(true);
    try {
      const imgs = await uploadChatImages(files);
      const newMsg = {
        id: generateId(),
        uid: activeUser,
        txt: text.trim(),
        t: Date.now(),
        imgs
      };
      updateState({ chat: [...chat, newMsg] });
      setText('');
      setFiles([]);
    } catch (e) {
      console.error(e);
      alert('Failed to send picture. Try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="chat-shell">
      <div className="chat-list">
        {chat.length === 0 ? (
          <div style={{textAlign:'center', color: 'var(--muted)', marginTop:32, fontSize:14}}>No messages yet. Send text or a photo.</div>
        ) : (
          chat.map((msg, idx) => {
            const isMe = msg.uid === activeUser;
            const userInit = (users[msg.uid]?.name || msg.uid).charAt(0).toUpperCase();
            const isLastMine = isMe && idx === chat.length - 1;
            const seenText = isLastMine ? 'Seen' : '';

            return (
              <div key={msg.id} className={`chat-row ${isMe ? 'mine' : 'theirs'}`}>
                {!isMe && <div className="chat-avatar">{userInit}</div>}
                <div className={`chat-bubble ${isMe ? 'mine' : 'theirs'}`}>
                  {msg.txt && <div>{msg.txt}</div>}
                  {msg.imgs?.map((src, i) => (
                    <img key={i} className="chat-img" src={src} alt="shared photo" />
                  ))}
                  <div className="chat-meta">{formatChatTime(msg.t)} {seenText}</div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {previewCount > 0 && (
        <div className="chat-preview">{previewCount} photo{previewCount > 1 ? 's' : ''} ready to send</div>
      )}

      <div className="chat-composer">
        <label className="chat-icon-btn interactive">
          +
          <input type="file" multiple accept="image/*" style={{display: 'none'}} onChange={(e) => setFiles(Array.from(e.target.files))} />
        </label>
        <input 
          className="input-light" 
          value={text} 
          onChange={(e) => setText(e.target.value)} 
          placeholder="Message or amount..." 
          style={{flex: 1}} 
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button className="chat-icon-btn interactive" style={{background: 'var(--accent)', color: 'var(--bg-base)'}} onClick={handleSend} disabled={uploading}>
          {uploading ? '...' : '↗'}
        </button>
      </div>
    </div>
  );
}
