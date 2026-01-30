
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Image as ImageIcon, Video, X, Loader2, Search, MapPin, Wand2 } from 'lucide-react';
import { geminiChat, generateImage, editImage, generateVideo, findGymLocation } from '../services/geminiService';
import { ChatMessage } from '../types';

const AIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await geminiChat(input);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.text,
        groundingLinks: response.groundingLinks
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I hit a snag. Try again?' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageGen = async () => {
    if (!input.trim() || isLoading) return;
    setMessages(prev => [...prev, { role: 'user', content: `Generate image: ${input}` }]);
    setIsLoading(true);
    try {
      const imgUrl = await generateImage(input, imageSize);
      if (imgUrl) {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Here is your custom gym art!', image: imgUrl }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Image generation failed.' }]);
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setMessages(prev => [...prev, { role: 'user', content: 'Uploaded an image for editing/video generation.', image: base64 }]);
      
      // Automatic choice: Offer to animate
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'I received your image! Would you like to "Edit" it with a prompt or "Animate" it into a video?' 
      }]);
    };
    reader.readAsDataURL(file);
  };

  const handleAction = async (action: 'edit' | 'video') => {
    const lastMsgWithImg = [...messages].reverse().find(m => m.image);
    if (!lastMsgWithImg?.image || !input.trim()) return;

    setIsLoading(true);
    try {
      if (action === 'edit') {
        const result = await editImage(lastMsgWithImg.image, input);
        if (result) setMessages(prev => [...prev, { role: 'assistant', content: 'Here is the edited image:', image: result }]);
      } else {
        const videoUrl = await generateVideo(lastMsgWithImg.image, input);
        if (videoUrl) setMessages(prev => [...prev, { role: 'assistant', content: 'Video ready!', video: videoUrl }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Operation failed.' }]);
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="bg-[#0f0f0f] border border-subtle w-[350px] md:w-[450px] h-[600px] mb-4 flex flex-col shadow-2xl rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-accent-gradient p-4 flex justify-between items-center text-black font-bold">
            <div className="flex items-center space-x-2">
              <MessageSquare size={20} />
              <span>FENRIZ ASSISTANT</span>
            </div>
            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-secondary text-center py-10">
                <p className="text-sm">Ask me about memberships, training, or generate some epic gym art!</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-accent text-black font-medium' : 'bg-zinc-800 text-white'}`}>
                  {msg.content}
                  {msg.image && <img src={msg.image} className="mt-2 rounded border border-subtle w-full" />}
                  {msg.video && <video src={msg.video} controls className="mt-2 rounded w-full" />}
                  {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-zinc-700 space-y-1">
                      <p className="text-[10px] uppercase tracking-widest opacity-60">Sources:</p>
                      {msg.groundingLinks.map((l, j) => (
                        <a key={j} href={l.uri} target="_blank" className="block text-accent hover:underline text-xs truncate">
                          {l.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-zinc-800 p-3 rounded-lg">
                  <Loader2 size={20} className="animate-spin text-accent" />
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 bg-zinc-900 border-t border-subtle space-y-3">
            <div className="flex items-center space-x-2">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask or describe an image..."
                className="flex-1 bg-black border border-subtle p-2 text-sm rounded focus:outline-none focus:border-accent"
              />
              <button onClick={handleSend} disabled={isLoading} className="p-2 bg-accent text-black rounded hover:bg-orange-600">
                <Send size={18} />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button onClick={handleImageGen} title="Generate Image" className="flex items-center space-x-1 bg-black border border-subtle px-2 py-1 rounded text-[10px] hover:border-accent">
                <ImageIcon size={12} /> <span>GEN 1K</span>
              </button>
              <button onClick={() => fileInputRef.current?.click()} title="Upload Image" className="flex items-center space-x-1 bg-black border border-subtle px-2 py-1 rounded text-[10px] hover:border-accent">
                <Wand2 size={12} /> <span>UPLOAD</span>
              </button>
              <button onClick={() => handleAction('edit')} title="Edit Image" className="flex items-center space-x-1 bg-black border border-subtle px-2 py-1 rounded text-[10px] hover:border-accent">
                <Search size={12} /> <span>EDIT</span>
              </button>
              <button onClick={() => handleAction('video')} title="Animate Video" className="flex items-center space-x-1 bg-black border border-subtle px-2 py-1 rounded text-[10px] hover:border-accent">
                <Video size={12} /> <span>VEO</span>
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
          </div>
        </div>
      )}
      
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="accent-gradient p-4 rounded-full shadow-2xl transform transition-all hover:scale-110 active:scale-95"
      >
        {isOpen ? <X size={24} className="text-black" /> : <MessageSquare size={24} className="text-black" />}
      </button>
    </div>
  );
};

export default AIChat;
