interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
}

export default function TestPage({ navigateTo }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">测试页面</h1>
        <p className="text-gray-500 mb-6">如果看到这个页面，说明基本渲染正常</p>
        <button
          onClick={() => navigateTo('home')}
          className="px-6 py-3 bg-blue-500 text-white rounded-xl"
        >
          返回首页
        </button>
      </div>
    </div>
  );
}