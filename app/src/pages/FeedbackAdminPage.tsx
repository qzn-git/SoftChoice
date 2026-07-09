import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Feedback } from '@shared/types';

interface Props {
  onBack: () => void;
}

export default function FeedbackAdminPage({ onBack }: Props) {
  const feedbacks = useStore((state) => state.feedbacks);
  const replyFeedback = useStore((state) => state.replyFeedback);
  const resolveFeedback = useStore((state) => state.resolveFeedback);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [error, setError] = useState('');

  const handleReply = () => {
    if (!selectedFeedback) return;
    setError('');
    const result = replyFeedback(selectedFeedback.id, replyContent);
    if (result.success) {
      setReplyContent('');
      setSelectedFeedback(null);
    } else {
      setError(result.message);
    }
  };

  const handleResolve = (feedback: Feedback) => {
    resolveFeedback(feedback.id);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待处理';
      case 'replied':
        return '已回复';
      case 'resolved':
        return '已解决';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'replied':
        return 'bg-blue-100 text-blue-700';
      case 'resolved':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'bug':
        return '🐛 Bug';
      case 'feature':
        return '✨ 功能';
      case 'suggest':
        return '💡 建议';
      case 'other':
        return '📝 其他';
      default:
        return type;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="sticky top-0 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 z-40 flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700"
        >
          <span className="text-xl">←</span>
        </button>
        <span className="font-semibold text-gray-900">反馈管理</span>
        <span className="ml-auto text-sm text-gray-500">{feedbacks.length} 条</span>
      </header>

      <div className="px-4 py-4">
        {feedbacks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-500">暂无反馈</p>
          </div>
        ) : (
          <div className="space-y-3">
            {feedbacks.map((feedback) => (
              <div
                key={feedback.id}
                className="bg-white rounded-xl shadow-sm p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">
                      {feedback.username}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(feedback.status)}`}>
                      {getStatusText(feedback.status)}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatDate(feedback.createdAt)}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">{getTypeText(feedback.type)}</span>
                  {feedback.email && (
                    <span className="text-xs text-gray-400">📧 {feedback.email}</span>
                  )}
                </div>

                <p className="text-sm text-gray-700 mb-3">{feedback.content}</p>

                {feedback.replies.length > 0 && (
                  <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">管理员回复：</div>
                    {feedback.replies.map((reply) => (
                      <div key={reply.id} className="text-sm text-gray-700">
                        <span className="font-medium">{reply.adminUsername}：</span>
                        {reply.content}
                        <span className="text-xs text-gray-400 ml-2">
                          {formatDate(reply.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  {feedback.status !== 'resolved' && (
                    <>
                      <button
                        onClick={() => setSelectedFeedback(feedback)}
                        className="flex-1 py-2 px-3 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        回复
                      </button>
                      <button
                        onClick={() => handleResolve(feedback)}
                        className="flex-1 py-2 px-3 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        标记已解决
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50" onClick={() => setSelectedFeedback(null)}>
          <div
            className="bg-white w-full rounded-t-2xl p-4 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-gray-900">回复反馈</span>
              <button onClick={() => setSelectedFeedback(null)} className="text-gray-400">
                ✕
              </button>
            </div>

            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="请输入回复内容..."
              className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={4}
            />

            {error && (
              <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-xl">
                {error}
              </div>
            )}

            <button
              onClick={handleReply}
              disabled={!replyContent.trim()}
              className={`w-full mt-4 py-3 rounded-xl text-sm font-medium transition-all ${
                replyContent.trim()
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              发送回复
            </button>
          </div>
        </div>
      )}
    </div>
  );
}