import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Feedback } from '@/types';

export default function MessageCenterPage() {
  const { currentUser, feedbacks, submitFeedback, replyFeedback } = useStore();
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [newFeedbackContent, setNewFeedbackContent] = useState('');
  const [feedbackType, setFeedbackType] = useState('suggestion');
  const [message, setMessage] = useState('');

  const userId = currentUser?.id || '';
  const filteredFeedbacks = currentUser?.role === 'admin'
    ? feedbacks
    : feedbacks.filter(f => f.userId === userId);

  const handleSubmitFeedback = async () => {
    const result = await submitFeedback(feedbackType, newFeedbackContent);
    setMessage(result.message);
    if (result.success) {
      setNewFeedbackContent('');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleReply = async () => {
    if (!selectedFeedback) return;
    const result = await replyFeedback(selectedFeedback, replyContent);
    setMessage(result.message);
    if (result.success) {
      setReplyContent('');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return '待处理';
      case 'replied': return '已回复';
      case 'resolved': return '已解决';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'replied': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const selectedFeedbackData = feedbacks.find(f => f.id === selectedFeedback);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
        <span className="text-sm text-gray-500">
          {currentUser?.role === 'admin' ? '管理员模式' : '普通用户模式'}
        </span>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${
          message.includes('成功') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">发送反馈</h3>
            
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">反馈类型</label>
              <select
                value={feedbackType}
                onChange={(e) => setFeedbackType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="suggestion">功能建议</option>
                <option value="bug">Bug报告</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">反馈内容</label>
              <textarea
                value={newFeedbackContent}
                onChange={(e) => setNewFeedbackContent(e.target.value)}
                placeholder="请输入您的反馈内容..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            <button
              onClick={handleSubmitFeedback}
              className="w-full px-4 py-2 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200"
            >
              提交反馈
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">我的消息</h3>
              <p className="text-sm text-gray-500 mt-1">
                {currentUser?.role === 'admin' ? '管理所有用户反馈' : '查看您的反馈及回复'}
              </p>
            </div>

            <div className="flex">
              <div className="w-1/2 border-r border-gray-100 max-h-[600px] overflow-y-auto">
                {filteredFeedbacks.length === 0 ? (
                  <div className="p-8 text-center text-gray-400">
                    <span className="text-4xl block mb-2">📭</span>
                    <p>暂无消息</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {filteredFeedbacks.map((feedback) => (
                      <button
                        key={feedback.id}
                        onClick={() => setSelectedFeedback(feedback.id)}
                        className={`w-full p-4 text-left transition-colors ${
                          selectedFeedback === feedback.id
                            ? 'bg-primary-50'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900">
                            {feedback.username}
                            {feedback.role === 'admin' && (
                              <span className="ml-2 text-xs px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full">管理员</span>
                            )}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(feedback.status)}`}>
                            {getStatusText(feedback.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{feedback.content}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(feedback.createdAt)}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-1/2 flex flex-col">
                {selectedFeedbackData ? (
                  <>
                    <div className="flex-1 p-4 overflow-y-auto">
                      <div className="mb-4 pb-4 border-b border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">
                            {selectedFeedbackData.username}
                            {selectedFeedbackData.role === 'admin' && (
                              <span className="ml-2 text-xs px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full">管理员</span>
                            )}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(selectedFeedbackData.status)}`}>
                            {getStatusText(selectedFeedbackData.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{selectedFeedbackData.content}</p>
                        <p className="text-xs text-gray-400 mt-2">{formatDate(selectedFeedbackData.createdAt)}</p>
                      </div>

                      {selectedFeedbackData.replies.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-700">回复记录</h4>
                          {selectedFeedbackData.replies.map((reply: Feedback['replies'][0]) => (
                            <div key={reply.id} className={`p-3 rounded-lg ${
                              reply.adminUsername ? 'bg-blue-50' : 'bg-gray-50'
                            }`}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-gray-900">
                                  {reply.username}
                                  {reply.adminUsername && (
                                    <span className="ml-2 text-xs px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full">管理员</span>
                                  )}
                                </span>
                                <span className="text-xs text-gray-400">{formatDate(reply.createdAt)}</span>
                              </div>
                              <p className="text-sm text-gray-600">{reply.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-4 border-t border-gray-100">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="输入回复内容..."
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none mb-3"
                        rows={3}
                      />
                      <button
                        onClick={handleReply}
                        className="w-full px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                      >
                        发送回复
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <span className="text-4xl block mb-2">👈</span>
                      <p>选择一条消息查看详情</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}