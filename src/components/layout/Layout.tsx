import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function Layout({ children, className = '' }: LayoutProps) {
  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar />
      <main className={`pt-16 ${className}`}>
        {children}
      </main>
    </div>
  );
}
