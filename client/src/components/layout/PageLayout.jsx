import Sidebar from './Sidebar';

export default function PageLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-base text-text-primary flex">
      <Sidebar />
      <main className="flex-1 ml-[240px] p-8 max-w-7xl w-full transition-all duration-300">
        {children}
      </main>
    </div>
  );
}
