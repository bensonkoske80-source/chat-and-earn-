import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { Send, Clock, DollarSign, User, XCircle } from 'lucide-react';

export default function ChatRoom() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [duration, setDuration] = useState(0);
  const [chatEnded, setChatEnded] = useState(false);

  const messagesEndRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data } = await API.get(`/chats/${sessionId}/messages`);
        setMessages(data || []);
        const sessions = await API.get('/chats/my-sessions');
        const current = sessions.data.find(s => s._id === sessionId);
        setSession(current);
      } catch (err) {
        console.error('Failed to load chat:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join-chat', sessionId);

    socket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('user-typing', ({ isTyping: typing }) => {
      setIsTyping(typing);
    });

    socket.on('chat-ended', () => {
      setChatEnded(true);
      clearInterval(timerRef.current);
    });

    return () => {
      socket.off('new-message');
      socket.off('user-typing');
      socket.off('chat-ended');
    };
  }, [socket, sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (session?.status === 'active' && !chatEnded) {
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 60000);
    }
    return () => clearInterval(timerRef.current);
  }, [session?.status, chatEnded]);

  const sendMessage = () => {
    if (!input.trim()) return;
    socket.emit('send-message', {
      sessionId,
      content: input,
      senderType: 'teacher',
    });
    setMessages((prev) => [...prev, {
      content: input,
      senderType: 'teacher',
      timestamp: new Date(),
    }]);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    socket.emit('typing', { sessionId, isTyping: true });
  };

  const endChat = () => {
    if (window.confirm('Are you sure you want to end this chat?')) {
      socket.emit('end-chat', { sessionId, duration });
      clearInterval(timerRef.current);
      setChatEnded(true);
    }
  };

  const earnings = session?.earnings || 2;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen pt-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 fixed top-16 w-full z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {session?.learnerName || `Learner #${session?.learnerId?.slice(-4)}`}
              </p>
              <div className="flex items-center space-x-3 text-xs text-gray-500">
                <span className="flex items-center"><Clock className="w-3 h-3 mr-1" />{duration} min</span>
                <span className="flex items-center"><DollarSign className="w-3 h-3 mr-1" />${(duration * earnings).toFixed(2)} earned</span>
              </div>
            </div>
          </div>
          {!chatEnded && (
            <Button variant="danger" size="sm" onClick={endChat}>
              <XCircle className="w-4 h-4 mr-1" /> End Chat
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 max-w-4xl mx-auto w-full pt-32 pb-24 px-4 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="text-center py-20">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Chat Connected!</h3>
            <p className="text-gray-500">Send a message to start the conversation</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.senderType === 'teacher' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                  msg.senderType === 'teacher'
                    ? 'bg-primary-600 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 rounded-bl-md'
                }`}>
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.senderType === 'teacher' ? 'text-primary-200' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {chatEnded && (
          <div className="text-center py-8">
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-green-800 mb-2">Chat Completed!</h3>
              <p className="text-green-700 text-sm mb-4">
                You earned <strong>${(duration * earnings).toFixed(2)}</strong> from this session.
              </p>
              <Button onClick={() => navigate('/dashboard')}>
                Back to Dashboard
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      {!chatEnded && (
        <div className="bg-white border-t border-gray-200 fixed bottom-0 w-full">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
              <Button onClick={sendMessage} disabled={!input.trim()} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
